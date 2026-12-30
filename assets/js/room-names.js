import { uniqueNamesGenerator, colors, animals } from "../vendor/unique-names-generator.js";

/**
 * Checks whether a given string is a valid room name: up to 63 alphanumeric
 * characters (a–z, A–Z, 0–9) and hyphens (-).
 *
 * @param {string} name - The room name to validate.
 * @returns {boolean} `true` if the name is valid; otherwise, `false`.
 */
export const isValidRoomName = (name) => /^[a-zA-Z0-9-]{1,63}$/.test(name);

/**
 * A memorable name for a room, e.g. "crimson-otter-azure-falcon". Knowing the
 * name is all it takes to join, so it uses two colour-animal pairs: a single
 * pair has too few combinations to keep a room from being guessed.
 *
 * @returns {string} A random room name.
 */
export const randomRoomName = () =>
	uniqueNamesGenerator({ dictionaries: [colors, animals, colors, animals], separator: "-", length: 4 });
