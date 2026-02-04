import { sendCoralogixLog } from 'Utils/coralogix/log';

/**
 * Normalizes a language code by extracting the base language and handling special cases.
 *
 * @param langCode - Raw language code from Accept-Language header (e.g., "en-US", "zh-hans")
 * @returns Normalized language code (e.g., "en", "zh-hans")
 *
 * @example
 * normalizeLangCode("en-US") → "en"
 */
function normalizeLangCode(langCode: string): string | null {
	if (!langCode || typeof langCode !== 'string') {
		return null;
	}
	const normalized = langCode.toLowerCase().trim();

	if (normalized === 'zh-hans') {
		return normalized;
	}
	// For all other languages, extract the base language code
	// Examples: en-US → en, fr-CA → fr, de-DE → de
	const match = normalized.match(/^([a-z]{2,3})/);
	return match ? match[1] : null;
}

/**
 * Parses the Accept-Language HTTP header and extracts language preferences
 *
 * @param acceptLanguageHeader - The Accept-Language header string
 *                               (e.g., "en-US,en;q=0.9,fr;q=0.8,de;q=0.7")
 * @returns Array of language codes ordered by preference (highest quality first)
 *
 * @example
 * parseAcceptLanguageHeader("en-US,en;q=0.9,fr;q=0.8,de;q=0.7")
 * // Returns: ['en', 'fr', 'de']
 */
export function parseAcceptLanguageHeader(
	acceptLanguageHeader: string,
): string[] {
	if (
		!acceptLanguageHeader ||
		typeof acceptLanguageHeader !== 'string' ||
		acceptLanguageHeader.trim() === '*'
	) {
		return [];
	}

	try {
		// Split by comma to get individual language entries
		const languageEntries = acceptLanguageHeader
			.split(',')
			.map(entry => entry.trim())
			.filter(Boolean);

		// Parse each entry to extract language code and quality value
		const parsedLanguages = languageEntries.map(entry => {
			// Split by semicolon to separate language code from quality value
			const [langCode, qualityPart] = entry.split(';').map(s => s.trim());

			// Extract quality value (default to 1.0 if not specified)
			let quality = 1.0;
			if (qualityPart && qualityPart.startsWith('q=')) {
				const qValue = parseFloat(qualityPart.substring(2));
				if (!isNaN(qValue)) {
					quality = qValue;
				}
			}
			return {
				code: langCode,
				quality,
			};
		});

		parsedLanguages.sort((a, b) => b.quality - a.quality);

		// Normalize language codes and remove nulls
		const normalizedLanguages = parsedLanguages
			.map(lang => normalizeLangCode(lang.code))
			.filter((code): code is string => code !== null);

		return normalizedLanguages;
	} catch (error) {
		sendCoralogixLog({
			title: 'Error parsing browser language from headers:',
			metaData: error,
			severity: 'ERROR',
		});
		return [];
	}
}

/**
 * Matches browser language preferences against supported application languages
 * and returns the first matching language code.
 *
 * @param browserLanguages - Array of language codes from browser (in order of preference)
 * @param supportedLanguages - Array of supported language objects from Redux store
 * @returns The matched language code, or null if no match found
 *
 * @example
 * matchBrowserLanguageWithSupported(
 *   ['fr', 'en'],
 *   [{ code: 'en' }, { code: 'fr' }, { code: 'de' }]
 * )
 * // Returns: 'fr' (first browser preference that's supported)
 *
 * @example
 * matchBrowserLanguageWithSupported(
 *   ['ja', 'ko'],
 *   [{ code: 'en' }, { code: 'fr' }]
 * )
 * // Returns: null (no match found)
 */
export function matchBrowserLanguageWithSupported(
	browserLanguages: string[],
	supportedLanguages: Array<{ code: string }>,
): string | null {
	if (
		!Array.isArray(browserLanguages) ||
		!Array.isArray(supportedLanguages) ||
		browserLanguages.length === 0 ||
		supportedLanguages.length === 0
	) {
		return null;
	}

	const supportedCodes = new Set(
		supportedLanguages
			.map(lang => lang.code?.toLowerCase())
			.filter(Boolean),
	);

	// Find the first browser language that is supported
	for (const browserLang of browserLanguages) {
		if (supportedCodes.has(browserLang.toLowerCase())) {
			return browserLang.toLowerCase();
		}
	}

	return null;
}

/**
 * Extracts and processes the browser's preferred language from the Accept-Language header,
 * matching it against supported languages.
 *
 * This is the main utility function that combines parsing and matching.
 *
 * @param acceptLanguageHeader - The Accept-Language header from the request
 * @param supportedLanguages - Array of supported language objects from the application
 * @returns The matched language code, or null if no match found
 *
 * @example
 * getSupportedLangFromAcceptLanguageHeader(
 *   "en-US,en;q=0.9,fr;q=0.8",
 *   [{ code: 'en' }, { code: 'fr' }, { code: 'de' }]
 * )
 * // Returns: 'en'
 */
export function getSupportedLangFromAcceptLanguageHeader(
	acceptLanguageHeader: string,
	supportedLanguages: Array<{
		code: string;
		name: string;
		displayName: string;
	}>,
): string | null {
	const browserLanguages = parseAcceptLanguageHeader(acceptLanguageHeader);
	return matchBrowserLanguageWithSupported(
		browserLanguages,
		supportedLanguages,
	);
}
