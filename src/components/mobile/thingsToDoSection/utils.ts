import {
	getCategoryUrlAsPath,
	getSubCategoryUrlAsPath,
} from 'Utils/collectionsUtils';

import type { CategoryInfo, EntityItem, SubCategoryInfo } from './types';

/**
 * Transforms category information into the entity format
 */
export const transformCategoryToEntity = (
	categoryInfo: CategoryInfo,
	categoryId: string,
	lang: string,
): EntityItem => {
	const { name, urlSlugs, displayName, heading } = categoryInfo;
	const categoryUrlAsPath = getCategoryUrlAsPath({
		urlSlugs,
		lang,
	});

	return {
		actualName: name,
		name: displayName || name,
		id: +categoryId,
		isCategory: true,
		as: categoryUrlAsPath,
		heading,
	};
};

/**
 * Transforms subcategory information into the entity format
 */
export const transformSubCategoryToEntity = (
	subCategoryInfo: SubCategoryInfo,
	subCategoryId: string,
	categoryId: string,
	lang: string,
): EntityItem => {
	const { name, urlSlugs, displayName, heading } = subCategoryInfo;
	const subCategoryUrlAsPath = getSubCategoryUrlAsPath({
		urlSlugs,
		lang,
	});

	return {
		actualName: name,
		name: displayName || name,
		id: +subCategoryId,
		isCategory: false,
		as: subCategoryUrlAsPath,
		categoryId: +categoryId,
		heading,
	};
};

/**
 * Processes categories and subcategories into a flat list of entities
 */
export const processCategoriesToEntities = (
	categoryList: string[],
	categories: Record<string, CategoryInfo>,
	subCategories: Record<string, SubCategoryInfo>,
	lang: string,
): EntityItem[] => {
	const entities: EntityItem[] = [];

	categoryList.forEach((categoryId: string) => {
		const categoryInfo = categories[categoryId];
		if (!categoryInfo) return;

		// Add category entity
		entities.push(
			transformCategoryToEntity(categoryInfo, categoryId, lang),
		);

		// Add subcategory entities
		categoryInfo.subCategories?.forEach((subCategoryId: string) => {
			const subCategoryInfo = subCategories[subCategoryId];
			if (!subCategoryInfo) return;

			entities.push(
				transformSubCategoryToEntity(
					subCategoryInfo,
					subCategoryId,
					categoryId,
					lang,
				),
			);
		});
	});

	return entities;
};
