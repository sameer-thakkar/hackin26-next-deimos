import type { MCrossSellRecommendations } from './types';

/**
 * Extracts the IDs from the array of recommended products.
 *
 * @param {Array<MCrossSellRecommendations.IProduct> | undefined} recommendedProducts - The array of recommended products.
 * @returns {Array<string>} - An array of product IDs.
 */
export const getTGIDsFromRawRecommendations = (
	recommendedProducts: Array<MCrossSellRecommendations.IProduct> | undefined,
) => {
	if (!recommendedProducts || recommendedProducts?.length === 0) {
		return [];
	}

	return recommendedProducts?.map(product => product?.id);
};
