/**
 * Utility functions for generating consistent review list keys in Zustand store
 */

import { GLOBAL_REVIEWS_KEY } from 'Constants/constants';

/**
 * Review list and `reviewsDataLoaded` key for homepage global reviews for a given language.
 */
export const generateGlobalReviewKey = (language: string): string => {
	return `${GLOBAL_REVIEWS_KEY}-${language.toUpperCase()}`;
};

/**
 * Generate a review list key for collection reviews
 * @param collectionId - The collection ID
 * @returns The review list key for the collection
 */
export const generateCollectionReviewKey = (collectionId: string): string => {
	return `collection-${collectionId}`;
};

/**
 * Generate a review list key for city reviews
 * @param cityCode - The city code
 * @returns The review list key for the city
 */
export const generateCityReviewKey = (cityCode: string): string => {
	return `city-${cityCode}`;
};

/**
 * Generate a review list key for persona reviews
 * @param cityCode - The city code
 * @param personaId - The persona ID
 * @returns The review list key for the persona
 */
export const generatePersonaReviewKey = (
	cityCode: string,
	personaId: number,
): string => {
	return `persona-${cityCode}-${personaId}`;
};

/**
 * Generate a review list key for category reviews
 * @param cityCode - The city code
 * @param categoryId - The category ID
 * @returns The review list key for the category
 */
export const generateCategoryReviewKey = (
	cityCode: string,
	categoryId: number,
): string => {
	return `category-${cityCode}-${categoryId}`;
};

/**
 * Generate a review list key for subcategory reviews
 * @param cityCode - The city code
 * @param subCategoryId - The subcategory ID
 * @returns The review list key for the subcategory
 */
export const generateSubCategoryReviewKey = (
	cityCode: string,
	subCategoryId: number,
): string => {
	return `subcategory-${cityCode}-${subCategoryId}`;
};
