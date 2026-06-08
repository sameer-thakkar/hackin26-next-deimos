import type { TTDGridProductSource } from './types';

export const RANKING_API_SOURCES: ReadonlySet<TTDGridProductSource> =
	new Set<TTDGridProductSource>(['RANKED_PRODUCTS', 'MAIN_PRODUCT']);

export const CITY_API_SOURCE: TTDGridProductSource = 'CITY_PRODUCTS';
