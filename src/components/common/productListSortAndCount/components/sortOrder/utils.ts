import {
	getQueryObject,
	getStringifiedQueryFromObject,
	removeKeysBasedOnConstant,
} from 'Utils/urlUtils';

import type { TSortMode, TSortOrderMode } from './types';

// Normalize a query string by parsing and re-stringifying (sorted keys)
export const normalizeQueryString = (
	queryString: string | undefined,
): string => {
	const obj = getQueryObject({ search: queryString || '' });
	return getStringifiedQueryFromObject(obj);
};

// Determine initial mode from current filters using provided available modes
export const deriveInitialModeFromFilters = (
	availableModes: Record<string, TSortOrderMode>,
	currentSortType: string | null,
	currentSortOrder: string | null,
): TSortMode | null => {
	// If no sort params, check if RECOMMENDED mode exists (urlParamValue: null)
	if (!currentSortType && !currentSortOrder) {
		const recommendedMode = Object.values(availableModes).find(
			mode => mode.type?.urlParamValue === null && mode.order === null,
		);
		if (recommendedMode) {
			return { label: recommendedMode.label, value: recommendedMode.key };
		}
	}

	const modeEntry = Object.entries(availableModes).find(([, mode]) => {
		if (mode.type?.urlParamValue === currentSortType) {
			if (currentSortOrder) return mode.order === currentSortOrder;
			return (
				mode.order === currentSortOrder ||
				mode.order === mode.type?.defaultOrder
			);
		}
		return false;
	});

	if (modeEntry) {
		const [, mode] = modeEntry as [string, TSortOrderMode];
		return { label: mode.label, value: mode.key };
	}
	return null;
};

// Merge existing query (without sort keys) with new filters to build next query string
export const buildNextQuery = (
	currentPageSortingParams: string,
	newFilters: Record<string, any>,
	sortFilterKeys: string[],
) => {
	const currentQuery = getQueryObject({ search: currentPageSortingParams });
	const queryWithoutSortFilters = removeKeysBasedOnConstant(
		currentQuery,
		sortFilterKeys,
	);
	const nextQueryObj = Object.assign({}, queryWithoutSortFilters, newFilters);
	return getStringifiedQueryFromObject(nextQueryObj);
};

// Same as buildNextQuery but returns the merged object instead of string
export const buildNextQueryObject = (
	currentPageSortingParams: string,
	newFilters: Record<string, any>,
	sortFilterKeys: string[],
) => {
	const currentQuery = getQueryObject({ search: currentPageSortingParams });
	const queryWithoutSortFilters = removeKeysBasedOnConstant(
		currentQuery,
		sortFilterKeys,
	);
	return Object.assign({}, queryWithoutSortFilters, newFilters);
};

// Update filters with selected mode meta while handling removals using provided available modes
export const applyModeToFilters = (
	availableModes: Record<string, TSortOrderMode>,
	baseFilters: Record<string, any>,
	modeKey: string,
): Record<string, any> => {
	const fullMode = Object.values(availableModes).find(
		(mode: TSortOrderMode) => mode.key === modeKey,
	);
	if (!fullMode) return baseFilters;
	const { type, order } = fullMode;
	const updated: Record<string, any> = { ...baseFilters };
	if (type && type.urlParamValue) updated['sort-type'] = type.urlParamValue;
	else delete updated['sort-type'];
	if (order) updated['sort-order'] = order;
	else delete updated['sort-order'];
	return updated;
};

// Extract only sort filters from a query string
export const extractSortFiltersFromQuery = (
	pageSortingParams: string,
): { 'sort-type'?: string; 'sort-order'?: string } => {
	const obj = getQueryObject({ search: pageSortingParams || '' });
	const result: { 'sort-type'?: string; 'sort-order'?: string } = {};
	if (obj['sort-type']) result['sort-type'] = obj['sort-type'] as string;
	if (obj['sort-order']) result['sort-order'] = obj['sort-order'] as string;
	return result;
};

// Build list of sort modes for UI from available modes
export const getSortModesList = (
	availableModes: Record<string, TSortOrderMode>,
): TSortMode[] => {
	return Object.values(availableModes).map(mode => ({
		label: mode.label,
		value: mode.key,
	}));
};

// Get default mode based on provided key or fall back to POPULARITY
export const getDefaultMode = (
	availableModes: Record<string, TSortOrderMode>,
	defaultModeKey?: string,
): TSortMode => {
	// If a default mode key is provided and exists in available modes, use it
	if (defaultModeKey && availableModes[defaultModeKey]) {
		return {
			label: availableModes[defaultModeKey].label,
			value: availableModes[defaultModeKey].key,
		};
	}
	// Otherwise, default to POPULARITY
	return {
		label: availableModes.POPULARITY.label,
		value: availableModes.POPULARITY.key,
	};
};
