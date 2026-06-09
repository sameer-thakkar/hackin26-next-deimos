import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import type { EntityItem } from '../types';
import { processCategoriesToEntities } from '../utils';

export const useCategoriesAndSubCategoryData = (): EntityItem[] => {
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const lang = useAppSelector(state => getCurrentLanguageCode(state));

	const categoryAndSubCategoryList = useZStore(state => {
		const categoryList = state.categoryList[currentCityCode] ?? [];

		return processCategoriesToEntities(
			categoryList,
			state.categories,
			state.subCategories,
			lang,
		);
	});

	return categoryAndSubCategoryList;
};
