import type { TProductCard } from '@headout/espeon/types';

export type TTDGridProductSource =
	| 'RANKED_PRODUCTS'
	| 'CITY_PRODUCTS'
	| 'MAIN_PRODUCT';

/** Shape returned by the related-products CDN endpoint (defensively typed). */
export type TRelatedProductsResponse =
	| { result?: { relatedProducts?: TProductCard[] } }
	| TProductCard[]
	| null;

/** Minimal slice of tour-group basic info needed to derive the city code. */
export type TTourGroupBasicInfo = {
	primaryCity?: { code?: string };
	city?: { code?: string };
	cityCode?: string;
};

export type TGetTTDGridProductsParams = {
	productId: number;
	lang: string;
	currency?: string;
	state: unknown;
	queryProductId?: string;
	utmSource?: string;
	utmMedium?: string;
};

export type TTDGridProductsResult = {
	products: TProductCard[];
	highlightedProductId: number;
};

export type TGetTTDGridHelmetParams = {
	zStore: unknown;
	lang: string;
	currentUrl: string;
};

export type TTDGridHelmetData = {
	title: string;
	metaDescription: string;
	openGraphImageParamters: Record<string, unknown>;
	currentUrl: string;
	isNoIndex: boolean;
	scripts: unknown[];
};
