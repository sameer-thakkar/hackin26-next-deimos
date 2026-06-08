import type { TProductInfo } from '@headout/espeon/components/ProductCard';
import type { TProductCard } from '@headout/espeon/types';

import type { WithPageErrorProps } from 'HOC/withPageError';

import type {
	TTDGridHelmetData,
	TTDGridProductSource,
} from 'Utils/ttdUtils/types';
import type { TIntlAdapter } from 'I18n/types';

export type TTDGridProduct = TProductCard & {
	source?: TTDGridProductSource;
};

export type TTDGridProductMeta = {
	gridPosition: number;
	source?: TTDGridProductSource;
	flowType?: string;
	bookingUrl: string;
};

/**
 * Shared product context threaded from the page through the grid and the
 * tracking hook. `TTDGridPageProps` and `TUseTTDGridTrackingParams` both build
 * on this so the common fields stay in sync.
 */
type TTDGridProductContext = {
	products: TTDGridProduct[];
	highlightedProductId: number;
	cityCode: string;
	clusterId?: string | null;
};

export type TTDGridPageProps = TTDGridProductContext & {
	lang: string;
	isMobile: boolean;
	isBot: boolean;
	currency: string;
};

export type TTDPageProps = WithPageErrorProps &
	Partial<TTDGridPageProps> & {
		helmetFunctions?: TTDGridHelmetData;
	};

export type TUseTTDGridTrackingParams = TTDGridProductContext;

export type TMapProductToGridItemParams = {
	product: TTDGridProduct;
	highlightedProductId: number;
	onCardClick: (product: TProductInfo) => void;
	intl: TIntlAdapter;
	bookingUrl: string;
};

export type TGridCardClickParams = {
	productId: number;
	productSource?: TTDGridProductSource;
	experienceName: string;
	averageRating: number;
	totalRatingCount: number;
	price?: number;
	ranking: number;
};
