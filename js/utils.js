/**
 * Utility functions and math helpers for SousChef AI
 */

/**
 * Converts a time string (e.g. "08:30 AM") to minutes since midnight for chronological sorting.
 * @param {string} timeStr - Time string
 * @returns {number} Minutes since midnight
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  if (timeStr.toLowerCase().includes('yesterday')) return -60;
  
  const matches = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!matches) return 9999;

  let hours = parseInt(matches[1]);
  const minutes = parseInt(matches[2]);
  const ampm = matches[3].toUpperCase();

  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Formats a number to USD currency representation.
 * @param {number} value - Numeric value
 * @returns {string} Currency string
 */
export function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

/**
 * Evaluates whether a recipe contains any specified allergens.
 * @param {Object} recipe - Recipe structure
 * @param {string[]} allergyList - Disliked/Allergen keywords
 * @returns {boolean} True if recipe contains allergens, false otherwise
 */
export function hasAllergen(recipe, allergyList) {
  return allergyList.some(allergen => 
    recipe.ingredients.some(ing => ing.name.toLowerCase().includes(allergen))
  );
}

/**
 * Converts a hex color to its RGB comma-separated components.
 * @param {string} hex - Hex color string
 * @returns {string} RGB string (e.g. "52, 168, 83")
 */
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 255, 255';
}
