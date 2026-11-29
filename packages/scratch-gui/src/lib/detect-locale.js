/**
 * @file
 * Utility function to detect locale from the browser setting or paramenter on the URL.
 */

import queryString from 'query-string';

/**
 * look for language setting in the browser. Check against supported locales.
 * If there's a parameter in the URL, override the browser setting
 * @param {Array.string} supportedLocales An array of supported locale codes.
 * @returns {string} the preferred locale
 */
const detectLocale = supportedLocales => {
    // School portal: always start in Japanese regardless of the device language
    // (school Chromebooks/iPads may be set to English). `?locale=` still overrides it,
    // e.g. `?locale=ja-Hira` for the hiragana version used by younger grades.
    const locale = 'ja';

    const queryParams = queryString.parse(location.search);
    // Flatten potential arrays and remove falsy values
    const potentialLocales = [].concat(queryParams.locale, queryParams.lang).filter(l => l);
    if (!potentialLocales.length) {
        return locale;
    }

    // Supported locale codes are mixed-case (e.g. `ja-Hira`), so compare case-insensitively
    const urlLocale = potentialLocales[0].toLowerCase();
    const matched = supportedLocales.find(l => l.toLowerCase() === urlLocale);
    if (matched) {
        return matched;
    }

    return locale;
};

export {
    detectLocale
};
