import dayjs from 'Utils/dayjsUtil';

import { SENSITIVE_COLLECTION_IDS } from 'Constants/constants';

import { HOLIDAY_CONFIG_LIST } from './constants';

/**
 * Determines if holiday theming should be excluded based on the given parameters.
 * @description
 * Holiday theming will be excluded if:
 * - The `country` is not provided.
 * - The current date is outside the `startDate` and `endDate` range.
 * - The `primaryCollectionId` is in the sensitive collection list.
 * - The `country` is not in the `includedCountries` list.
 */
export const shouldExcludeHolidayTheming = (
	country: string,
	includedCountries?: string[],
	includedCollectionIDs?: number[],
	primaryCollectionId?: number,
	startDate?: string,
	endDate?: string,
) => {
	if (!country && !primaryCollectionId) return true;

	const today = dayjs();
	if (
		!!startDate &&
		!!endDate &&
		!today.isBetween(startDate, endDate, 'day', '[]')
	) {
		return true;
	}

	if (
		primaryCollectionId &&
		SENSITIVE_COLLECTION_IDS.includes(primaryCollectionId)
	)
		return true;

	// If this holiday explicitly targets a collection and the current collection matches,
	// we should NOT exclude, regardless of country/includedCountries.
	if (
		primaryCollectionId &&
		Array.isArray(includedCollectionIDs) &&
		includedCollectionIDs.length > 0 &&
		includedCollectionIDs.includes(primaryCollectionId)
	) {
		return false;
	}

	return (
		!country ||
		!(includedCountries?.length && includedCountries.includes(country))
	);
};

export const getActiveHolidayTheme = (
	country: string,
	primaryCollectionId?: number,
) => {
	return Object.values(HOLIDAY_CONFIG_LIST).find(holiday => {
		const shouldExclude = shouldExcludeHolidayTheming(
			country,
			holiday.includedCountries,
			holiday.includedCollectionIDs,
			primaryCollectionId,
			holiday.startDate,
			holiday.endDate,
		);

		return !shouldExclude;
	});
};
