/**
 * Utility functions for generating consistent blog list keys in Zustand store
 */

/**
 * Generate a blog list key for collection blogs
 * @param collectionId - The collection ID
 * @returns The blog list key for the collection
 */
export const generateCollectionBlogKey = (collectionId: string): string => {
	return `collection-${collectionId}`;
};

/**
 * Generate a blog list key for city blogs
 * @param cityCode - The city code
 * @returns The blog list key for the city
 */
export const generateCityBlogKey = (cityCode: string): string => {
	return `city-${cityCode}`;
};

/**
 * Generate a blog list key for category blogs
 * @param cityCode - The city code
 * @param categoryId - The category ID
 * @returns The blog list key for the category
 */
export const generateCategoryBlogKey = (
	cityCode: string,
	categoryId: number,
): string => {
	return `category-${cityCode}-${categoryId}`;
};

/**
 * Generate a blog list key for subcategory blogs
 * @param cityCode - The city code
 * @param subCategoryId - The subcategory ID
 * @returns The blog list key for the subcategory
 */
export const generateSubCategoryBlogKey = (
	cityCode: string,
	subCategoryId: number,
): string => {
	return `subcategory-${cityCode}-${subCategoryId}`;
};
