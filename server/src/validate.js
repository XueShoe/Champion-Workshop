import { ROLES, SLOTS, STAT_NAMES, MAX_STAT, MAX } from "./constants.js";

function isObject(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

// Stat numbers must be a valid number
function isGoodNumber(x) {
  return typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= MAX_STAT;
}

function isUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// For required text, trimmed unless empty or too long
function getRequiredText(body, field, label, maxLength, errors, prefix = "") {
  const value = body[field];

  if (typeof value !== "string" || value.trim() === "") {
    errors.push({ field: prefix + field, message: label + " is required" });
    return undefined;
  }

  const text = value.trim();
  if (text.length > maxLength) {
    errors.push({
      field: prefix + field,
      message: label + " must be " + maxLength + " characters or fewer",
    });
    return undefined;
  }

  return text;
}

// For optional text, undefined = leave empty, null = clear, string = trimmed
function getOptionalText(body, field, label, maxLength, errors, prefix = "") {
  const value = body[field];

  if (value === undefined) return undefined;
  if (value === null) return null;

  if (typeof value !== "string") {
    errors.push({ field: prefix + field, message: label + " must be a text" });
    return undefined;
  }

  const text = value.trim();
  if (text === "") return null;

  if (text.length > maxLength) {
    errors.push({
      field: prefix + field,
      message: label + " must be " + maxLength + " characters or fewer",
    });
    return undefined;
  }

  return text;
}

// For ability, check fields, returns cleaned data
function checkAbility(body, errors, prefix) {
  const data = {};

  if (SLOTS.includes(body.slot)) {
    data.slot = body.slot;
  } else {
    errors.push({
      field: prefix + "slot",
      message: "The slot is required and must be one of: " + SLOTS.join(", "),
    });
  }

  data.name = getRequiredText(body, "name", "Name", MAX.abilityName, errors, prefix);
  data.description = getRequiredText(body, "description", "Description", MAX.description, errors, prefix);

  const details = getOptionalText(body, "details", "Details", MAX.details, errors, prefix);
  if (details !== undefined) {
    data.details = details;
  }

  const scaling = getOptionalText(body, "scaling", "Scaling", MAX.scaling, errors, prefix);
  if (scaling !== undefined) {
    data.scaling = scaling;
  }

  return data;
}

// For ability POST and PUT, input must be a valid JSON object and has all required and valid fields
export function validateAbility(body) {
  const errors = [];

  if (!isObject(body)) {
    errors.push({ field: "body", message: "The request body must be a valid JSON object" });
    return { errors, data: null };
  }

  const data = checkAbility(body, errors, "");
  return { errors, data };
}

// Check that the stats are valid inputs
function checkStats(stats, errors) {
  // Stat object must be formatted correctly
  if (!isObject(stats)) {
    errors.push({
      field: "stats",
      message: 'The stats must be an object like { "health": { "base": 600, "perLevel": 100 } }',
    });
    return undefined;
  }

  const cleanStats = {};

  for (const name in stats) {
    const stat = stats[name];
    const field = "stats." + name;

    // Stat must be a approved stat
    if (!STAT_NAMES.includes(name)) {
      errors.push({
        field: field,
        message: 'Unknown stat "' + name + '". List of allowed stats: ' + STAT_NAMES.join(", "),
      });
      continue;
    }
    
    // Stat value must be formatted correctly
    if (!isObject(stat)) {
      errors.push({ field: field, message: name + ' must look like { "base": 100, "perLevel": 10 }' });
      continue;
    }

    let ok = true;

    // Stat value must be a valid number
    if (!isGoodNumber(stat.base)) {
      errors.push({
        field: field + ".base",
        message: name + " base must be a number between 0 and " + MAX_STAT,
      });
      ok = false;
    }

    const hasPerLevel = stat.perLevel !== undefined && stat.perLevel !== null;
    if (hasPerLevel && !isGoodNumber(stat.perLevel)) {
      errors.push({
        field: field + ".perLevel",
        message: name + " perLevel must be a number between 0 and " + MAX_STAT,
      });
      ok = false;
    }

    if (ok) {
      if (hasPerLevel) {
        cleanStats[name] = { base: stat.base, perLevel: stat.perLevel };
      } else {
        cleanStats[name] = { base: stat.base };
      }
    }
  }

  return cleanStats;
}

// For new champion abilities, makes sure the abilities for new champion are valid inputs
function checkAbilityList(list, errors) {
  if (!Array.isArray(list)) {
    errors.push({ field: "abilities", message: "The abilities must be in a list" });
    return [];
  }

  const usedSlots = [];
  const abilities = [];

  for (let i = 0; i < list.length; i++) {
    const prefix = "abilities[" + i + "].";

    if (!isObject(list[i])) {
      errors.push({ field: "abilities[" + i + "]", message: "Each ability must be an object" });
      continue;
    }

    const ability = checkAbility(list[i], errors, prefix);

    // Only one ability per slot
    if (ability.slot) {
      if (usedSlots.includes(ability.slot)) {
        errors.push({
          field: prefix + "slot",
          message: "Only one " + ability.slot + " ability is allowed per champion",
        });
      }
      usedSlots.push(ability.slot);
    }

    abilities.push(ability);
  }

  return abilities;
}

// For POST and PUT request for champions, make sure all fields, stats, and abilites are valid
export function validateChampion(body, allowAbilities) {
  const errors = [];
  const data = {};
  let abilities = [];

  if (!isObject(body)) {
    errors.push({ field: "body", message: "The request body must be a JSON object" });
    return { errors, data, abilities };
  }

  data.name = getRequiredText(body, "name", "Name", MAX.name, errors);
  data.title = getRequiredText(body, "title", "Title", MAX.title, errors);
  data.lore = getRequiredText(body, "lore", "Lore", MAX.lore, errors);

  if (ROLES.includes(body.role)) {
    data.role = body.role;
  } else {
    errors.push({
      field: "role",
      message: "The role is required and must be one of: " + ROLES.join(", "),
    });
  }

  const splashArt = getOptionalText(body, "splashArtUrl", "Splash art URL", MAX.splashArt, errors);
  if (typeof splashArt === "string" && !isUrl(splashArt)) {
    errors.push({
      field: "splashArtUrl",
      message: "The splash art URL must start with http:// or https://",
    });
  } else if (splashArt !== undefined) {
    data.splashArtUrl = splashArt;
  }

  if (body.stats !== undefined) {
    const stats = checkStats(body.stats, errors);
    if (stats) {
      data.stats = stats;
    }
  }

  if (allowAbilities && body.abilities !== undefined) {
    abilities = checkAbilityList(body.abilities, errors);
  }

  return { errors, data, abilities };
}