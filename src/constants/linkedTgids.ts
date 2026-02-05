/**
 * Configuration for linked TGIDs that share calendar data with date-based routing.
 *
 * When a user is on one TGID and selects a date that belongs to the partner TGID,
 * they will be redirected to the partner's select page.
 */

export interface LinkedTgidConfig {
	tgidA: string; // Handles dates BEFORE cutoffDate
	tgidB: string; // Handles dates ON or AFTER cutoffDate
	cutoffDate: string; // YYYY-MM-DD format
}

export const LINKED_TGID_CONFIGS: LinkedTgidConfig[] = [
	{
		tgidA: '3031',
		tgidB: '40361',
		cutoffDate: '2026-04-01', // April 1st, 2026
	},
];

/**
 * Get linked TGID config for a given TGID
 */
export const getLinkedTgidConfig = (
	tgid: string | number,
): LinkedTgidConfig | null => {
	const tgidStr = String(tgid);
	return (
		LINKED_TGID_CONFIGS.find(
			config => config.tgidA === tgidStr || config.tgidB === tgidStr,
		) ?? null
	);
};

/**
 * Get the partner TGID for a given TGID
 */
export const getPartnerTgid = (tgid: string | number): string | null => {
	const config = getLinkedTgidConfig(tgid);
	if (!config) return null;
	const tgidStr = String(tgid);
	return tgidStr === config.tgidA ? config.tgidB : config.tgidA;
};

/**
 * Determine which TGID should handle a given date based on the cutoff
 */
export const getTgidForDate = (
	currentTgid: string | number,
	date: string,
): string => {
	const config = getLinkedTgidConfig(currentTgid);
	if (!config) return String(currentTgid);

	const dateObj = new Date(date);
	const cutoffObj = new Date(config.cutoffDate);

	// If date is before cutoff, use tgidA; otherwise use tgidB
	return dateObj < cutoffObj ? config.tgidA : config.tgidB;
};

/**
 * Check if date selection requires redirect to partner TGID
 */
export const shouldRedirectForDate = (
	currentTgid: string | number,
	date: string,
): boolean => {
	const targetTgid = getTgidForDate(currentTgid, date);
	return targetTgid !== String(currentTgid);
};
