const generateUUID = (): string => {
	if (
		typeof crypto !== 'undefined' &&
		typeof crypto.randomUUID === 'function'
	) {
		return crypto.randomUUID();
	}
	// Fallback for older browsers
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
		/[xy]/g,
		(char: string) => {
			const random = (Math.random() * 16) | 0;
			const value = char === 'x' ? random : (random & 0x3) | 0x8;
			return value.toString(16);
		},
	);
};

let searchSessionId: string | null = null;
let suggestionsRequestId: string | null = null;

export const startSearchSession = (): string => {
	if (!searchSessionId) {
		searchSessionId = generateUUID();
	}
	return searchSessionId;
};

export const endSearchSession = (): void => {
	searchSessionId = null;
};

export const getSearchSessionId = (): string | null => searchSessionId;

export const generateSuggestionsRequestId = (): string => {
	suggestionsRequestId = generateUUID();
	return suggestionsRequestId;
};

export const getSuggestionsRequestId = (): string | null =>
	suggestionsRequestId;
