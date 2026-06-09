import { useMemo } from 'react';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type {
	TCategoriesAndSubCategoriesMap,
	TStarredCategoriesAndSubCategoriesList,
} from '@headout/espeon/components/SliceThingsToDoSection';

import {
	buildCategoriesAndSubCategoriesMap,
	processCategoriesToEntities,
} from 'Containers/common/collectionsPage/components/thingsToDoSection/utils';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

type TUseCategoriesDataReturn = {
	categoriesAndSubCategoriesMap: TCategoriesAndSubCategoriesMap;
	starredCategoriesAndSubcategoriesList: TStarredCategoriesAndSubCategoriesList;
	showStarredCategories: boolean;
};

/**
 * Custom hook to process and build categories/subcategories data from Zustand
 */
export const useCategoriesData = (): TUseCategoriesDataReturn => {
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const lang = useAppSelector(getCurrentLanguageCode);

	// Get raw data from Zustand
	const { categoryList, categories, subCategories, starredCategoriesInfo } =
		useZStore(state => ({
			categoryList: state.categoryList[currentCityCode] || [],
			categories: state.categories,
			subCategories: state.subCategories,
			starredCategoriesInfo: state.starredCategoriesAndSubCategories,
		}));

	const showStarredCategories = Boolean(starredCategoriesInfo?.length);

	// Process entities with proper memoization
	const categoriesAndSubCategoriesInfo = useMemo(
		() =>
			processCategoriesToEntities(
				categoryList,
				categories,
				subCategories,
				lang,
			),
		[categoryList, categories, subCategories, lang],
	);

	// Build categories and subcategories map
	const categoriesAndSubCategoriesMap = useMemo(
		() =>
			buildCategoriesAndSubCategoriesMap(
				categoriesAndSubCategoriesInfo,
				showStarredCategories,
			),
		[categoriesAndSubCategoriesInfo, showStarredCategories],
	);

	// Build starred categories list
	const starredCategoriesAndSubcategoriesList = useMemo(() => {
		if (!starredCategoriesInfo) return [];

		return starredCategoriesInfo
			.map(({ categoryId, subCategoryId, rank }) => {
				const entityData = categoriesAndSubCategoriesMap.get(
					categoryId ?? subCategoryId ?? 0,
				);
				if (!entityData) return null;

				return {
					entityDetails: entityData.entityDetails,
					rank,
				};
			})
			.filter(Boolean) as TStarredCategoriesAndSubCategoriesList;
	}, [starredCategoriesInfo, categoriesAndSubCategoriesMap]);

	return {
		categoriesAndSubCategoriesMap,
		starredCategoriesAndSubcategoriesList,
		showStarredCategories,
	};
};
