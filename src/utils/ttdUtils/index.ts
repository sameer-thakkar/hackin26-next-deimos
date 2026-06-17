import { fetchRelatedProducts } from 'Services/products/fetchRelatedProducts';

import type { TProductCard } from '@headout/espeon/types';

import {
	getMetaDescription,
	getOGImageParams,
	getTitle,
} from 'Utils/citiesFeedPage';
import { isValidUTM } from 'Utils/collectionsUtils';
import { CITY_API_SOURCE, RANKING_API_SOURCES } from 'Utils/ttdUtils/constants';

import type {
	TGetTTDGridHelmetParams,
	TGetTTDGridProductsParams,
	TRelatedProductsResponse,
	TTDGridHelmetData,
	TTDGridProductSource,
	TTDGridProductsResult,
	TTourGroupBasicInfo,
} from './types';

export const isTTDTraffic = (query: Record<string, any>): boolean => {
	const productId = Number(query.product_id);
	return (
		query.utm_source === 'google' &&
		(query.utm_medium === 'ttd' || query.channel === 'ttd') &&
		Number.isInteger(productId)
	);
};

/**
 * Determine which product to highlight.
 * Returns the product ID when the UTM params are valid, otherwise undefined.
 */
export const getHighlightedProductId = (
	productId: number | undefined,
	utmSource: string | undefined,
	utmMedium: string | undefined,
): number | undefined => {
	if (isValidUTM(productId ?? '', utmSource ?? '', utmMedium ?? '')) {
		const parsedId = Number(productId);
		if (Number.isFinite(parsedId)) {
			return parsedId;
		}
	}
	return undefined;
};

/**
 * Reorder products: move highlighted product to position 0 if present.
 * If not found, return products unchanged (Google guidelines: still show grid).
 */
export const reorderWithHighlight = <T extends { id: number }>(
	products: T[],
	highlightedId: number | undefined,
): T[] => {
	const idx = products.findIndex(p => p.id === highlightedId);
	if (idx === -1) return products;
	const highlighted = products[idx];
	const rest = [...products.slice(0, idx), ...products.slice(idx + 1)];
	return [highlighted, ...rest];
};

/**
 * Derive the city code from a tour group's basic info, falling back through the
 * known shapes the API may return. Returns an empty string when unavailable.
 */
export const getTTDCityCode = (
	tourGroupBasicInfo: TTourGroupBasicInfo | null | undefined,
): string =>
	tourGroupBasicInfo?.primaryCity?.code ||
	tourGroupBasicInfo?.city?.code ||
	tourGroupBasicInfo?.cityCode ||
	'';

/** Normalise the related-products response into a flat product array. */
const normalizeRelatedProducts = (
	response: TRelatedProductsResponse,
): TProductCard[] => {
	if (Array.isArray(response)) return response;
	const tourGroups = response?.result?.relatedProducts;
	return Array.isArray(tourGroups) ? tourGroups : [];
};

/**
 * Fetch related products for a tour group and order them for the grid:
 * resolves the highlighted product (Google UTM aware) and moves it to the front.
 * Network failures degrade gracefully to an empty grid.
 */
export const getTTDGridProducts = async ({
	productId,
	lang,
	currency,
	state,
	utmSource,
	utmMedium,
}: TGetTTDGridProductsParams): Promise<TTDGridProductsResult> => {
	const relatedResponse = await fetchRelatedProducts({
		tourGroupId: productId,
		language: lang,
		currency,
		state,
	}).catch(() => null);

	const highlightedProductId = getHighlightedProductId(
		productId,
		utmSource,
		utmMedium,
	);

	return {
		products: reorderWithHighlight(
			normalizeRelatedProducts(relatedResponse),
			highlightedProductId,
		),
		highlightedProductId,
	};
};

/**
 * Build the helmet metadata for the TTD grid page. The page is always
 * no-indexed and reuses the city-feed title/description/OG helpers.
 */
export const getTTDGridHelmetData = ({
	zStore,
	lang,
	currentUrl,
}: TGetTTDGridHelmetParams): TTDGridHelmetData => ({
	title: getTitle({ zStore, lang }),
	metaDescription: getMetaDescription({ zStore, lang }),
	openGraphImageParamters: getOGImageParams({
		zStore,
		lang,
		url: currentUrl,
	}),
	currentUrl,
	isNoIndex: true,
	scripts: [],
});

export const getProductSourceCounts = (
	products: Array<{ source?: TTDGridProductSource }>,
) => {
	let numProductsReturnedByRankingApi = 0;
	let numProductsReturnedByCityApi = 0;

	products.forEach(product => {
		if (product.source && RANKING_API_SOURCES.has(product.source)) {
			numProductsReturnedByRankingApi += 1;
		}
		if (product.source === CITY_API_SOURCE) {
			numProductsReturnedByCityApi += 1;
		}
	});

	return {
		numProductsReturnedByRankingApi,
		numProductsReturnedByCityApi,
	};
};
