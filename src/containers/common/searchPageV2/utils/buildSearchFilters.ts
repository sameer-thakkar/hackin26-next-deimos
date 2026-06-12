import type { TFilterItem } from '@headout/espeon/components/common/Filters';
import type { TFilterGroupConfig } from '@headout/espeon/components/ProductCardGrid';
import { getIconName } from '@headout/onix/web/utils/index';

import {
	DEFAULT_DISPLAY_CONFIG,
	FILTER_ID_CITIES,
	FILTER_ID_SUBCATEGORIES,
} from 'Containers/common/searchPageV2/constants';
import type { TBuildFiltersArgs } from 'Containers/common/searchPageV2/types';

export const buildSearchFilters = ({
	availableCityFilters,
	availableSubcategoryFilters,
	selectedCityCodes,
	selectedSubcategoryIds,
	cityFilterTitle,
	categoryFilterTitle,
}: TBuildFiltersArgs): TFilterGroupConfig[] | undefined => {
	const groups: TFilterGroupConfig[] = [];

	if (availableCityFilters.length) {
		groups.push({
			id: FILTER_ID_CITIES,
			title: cityFilterTitle,
			items: availableCityFilters.map(c => ({
				id: c.code,
				label: c.name,
				isSelected: selectedCityCodes.includes(c.code),
			})),
			displayConfig: {
				...DEFAULT_DISPLAY_CONFIG,
				pillConfig: 'onlySelected',
			},
		});
	}

	if (availableSubcategoryFilters.length) {
		const selectedIdsAsStrings = selectedSubcategoryIds.map(String);
		groups.push({
			id: FILTER_ID_SUBCATEGORIES,
			title: categoryFilterTitle,
			items: availableSubcategoryFilters.map(s => ({
				id: String(s.id),
				label: s.name,
				isSelected: selectedIdsAsStrings.includes(String(s.id)),
				iconName: getIconName({ subcategoryId: s.id }),
			})),
			displayConfig: DEFAULT_DISPLAY_CONFIG,
		});
	}

	return groups.length ? groups : undefined;
};

/**
 * Espeon's `onFilterChange(filterId, items)` passes the full items array with
 * each item's updated `isSelected` flag — NOT just the selected ones (see
 * espeon FilterPills.tsx). Filter by `isSelected` before extracting ids.
 */
export const getSelectedCityCodesFromFilterItems = (
	items: TFilterItem[],
): string[] => items.filter(i => i.isSelected).map(i => String(i.id));

export const getSelectedSubcategoryIdsFromFilterItems = (
	items: TFilterItem[],
): (number | string)[] => items.filter(i => i.isSelected).map(i => i.id);
