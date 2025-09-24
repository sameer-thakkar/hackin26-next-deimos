import { useSelector } from 'react-redux';
import { useZStore } from 'Zustand/ZustandProvider';

import { getCurrentLanguage } from '@headout/aqua';

import { getCurrentCityCode } from 'Utils/stateUtils';

import type { EntityItem } from '../types';
import { processCategoriesToEntities } from '../utils';

export const useCategoriesAndSubCategoryData = (): EntityItem[] => {
	const currentCityCode = useSelector(getCurrentCityCode);
	const lang = useSelector(getCurrentLanguage);

	const categoryAndSubCategoryList = useZStore(state => {
		const categoryList = state.categoryList[currentCityCode];

		return processCategoriesToEntities(
			categoryList,
			state.categories,
			state.subCategories,
			lang,
		);
	});

	return categoryAndSubCategoryList;
};
