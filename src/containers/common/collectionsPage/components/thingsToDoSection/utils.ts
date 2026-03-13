import type { TCategoriesAndSubCategoriesMap } from '@headout/espeon/components/SliceThingsToDoSection';

import { getUrlSlugByLang } from 'Utils/urlUtils';

import type { TCategoryInfo, TEntity, TSubCategoryInfo } from './types';

/**
 * Processes categories and subcategories from Zustand store into a flat list of entities
 */
export const processCategoriesToEntities = (
	categoryList: string[],
	categories: Record<string, TCategoryInfo>,
	subCategories: Record<string, TSubCategoryInfo>,
	lang: string,
): TEntity[] => {
	return categoryList.flatMap(categoryId => {
		const categoryInfo = categories[categoryId];
		if (!categoryInfo) return [];

		const { name, urlSlugs, displayName, heading } = categoryInfo;
		const categoryUrlAsPath = getUrlSlugByLang({
			urlSlugs,
			lang,
		});

		const categoryEntity: TEntity = {
			actualName: name,
			name: displayName || name,
			id: +categoryId,
			isCategory: true,
			as: categoryUrlAsPath || '',
			heading,
		};

		const subCategoryEntities =
			categoryInfo.subCategories?.flatMap(subCategoryId => {
				const subCategoryInfo = subCategories[subCategoryId];
				if (!subCategoryInfo) return [];

				const {
					name: subName,
					urlSlugs: subUrlSlugs,
					displayName: subDisplayName,
					heading: subHeading,
				} = subCategoryInfo;

				const subCategoryUrlAsPath = getUrlSlugByLang({
					urlSlugs: subUrlSlugs,
					lang,
				});

				return [
					{
						actualName: subName,
						name: subDisplayName || subName,
						id: +subCategoryId,
						isCategory: false,
						as: subCategoryUrlAsPath || '',
						categoryId: +categoryId,
						heading: subHeading,
					},
				];
			}) || [];

		return [categoryEntity, ...subCategoryEntities];
	});
};

/**
 * Builds a map of categories and their subcategories
 */
export const buildCategoriesAndSubCategoriesMap = (
	entities: TEntity[],
	showStarredCategories: boolean,
): TCategoriesAndSubCategoriesMap => {
	if (!entities.length) return new Map();

	const catAndSubCatMap: TCategoriesAndSubCategoriesMap = new Map();

	entities.forEach(category => {
		const { id, isCategory } = category;
		if (isCategory) {
			catAndSubCatMap.set(+id, {
				entityDetails: category,
				subCategories: [],
			});
		} else {
			if (showStarredCategories) {
				catAndSubCatMap.set(+id, {
					entityDetails: category,
				});
			} else {
				// For subcategories, get the parent category
				const categoryId =
					'categoryId' in category ? category.categoryId : undefined;
				const parentCategory =
					typeof categoryId === 'number'
						? catAndSubCatMap.get(categoryId)
						: undefined;
				if (parentCategory?.subCategories) {
					parentCategory.subCategories.push(category);
				}
			}
		}
	});

	return catAndSubCatMap;
};
