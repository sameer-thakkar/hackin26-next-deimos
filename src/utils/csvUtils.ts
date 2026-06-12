/**
 * Splits a comma-separated string into a trimmed, non-empty array of strings.
 */
export const parseCsv = (raw: string | undefined): string[] => {
	if (!raw) return [];
	return raw
		.split(',')
		.map(s => s.trim())
		.filter(Boolean);
};
