export type TCityBasicInfo = {
	code: string;
	/** Returned by basic-info API (requests use city codes only). */
	id: number;
	displayName: string;
	urlSlugs: Record<string, string>;
};
