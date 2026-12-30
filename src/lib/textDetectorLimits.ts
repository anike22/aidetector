export const GUEST_TEXT_DETECTOR_MAX_WORDS = 1_200;
export const REGISTERED_TEXT_DETECTOR_MAX_WORDS = 20_000;

/** Website text checks count Unicode code points, including spaces and line breaks. */
export const TEXT_CHECK_CHARACTERS = 20_000;
export const textCharacters = (text: string) => Array.from(text).length;
export const textTooLong = (text: string) => textCharacters(text) > TEXT_CHECK_CHARACTERS;
export const TEXT_LIMIT_MESSAGE = 'Please shorten your text to 20,000 characters or fewer.';
