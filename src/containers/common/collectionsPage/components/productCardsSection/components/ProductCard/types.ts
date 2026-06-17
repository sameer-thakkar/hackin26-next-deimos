import type { TCurrency } from 'Zustand/entityTypes/generics';
import type { TProduct } from 'Zustand/entityTypes/product';

import type { TProductInfoClickParams } from 'Containers/common/collectionsPage/components/productCardsSection/types';

/**
 * Labels configuration for product card components
 */
export type TProductCardLabels = {
	mainCta: string;
	highlightsMoreDetails: string;
	ratingsNew: string;
	pricing: {
		from: string;
		offPercentage: string;
		cashbackText: string;
	};
	more: string;
	yourPick: string;
	descriptors: {
		FREE_CANCELLATION: string;
		BOOK_NOW_PAY_LATER: string;
		EXTENDED_VALIDITY: string;
		AUDIO_GUIDE: string;
		GUIDED_TOUR: string;
		TRANSFERS: string;
		HOTEL_PICKUP: string;
		MEALS_INCLUDED: string;
	};
	longDescriptorTexts: {
		FREE_CANCELLATION_HOURS: string;
		FREE_CANCELLATION_DAYS: string;
		EXTENDED_VALIDITY: string;
		BOOK_NOW_PAY_LATER_SUBTEXT: string;
	};
};

type TProductCardWithPosition = TProduct & { position: number };

/**
 * Props for the ProductCard component
 */
export type TProductCardProps = {
	/** Product data object */
	product: TProduct;
	/** Index position of the card in the list */
	index: number;
	/** Whether the component is rendered on mobile */
	isMobile: boolean;
	/** Language code (e.g., 'en', 'es', 'fr') */
	lang: string;
	/** Map of currency codes to currency objects */
	currenciesMap: Record<string, TCurrency>;
	/** Localized labels for the product card */
	labels: TProductCardLabels;
	/** Collection ID the product belongs to */
	collectionId: string;
	/** ID of the highlighted/pinned product */
	highlightedProductId?: string | number;
	/** Whether to disable the ratings label */
	disableRatingsLabel: boolean;
	/** Callback when card comes into view */
	onCardView: (product: TProductCardWithPosition) => void;
	/** Callback when card is clicked */
	onCardClick: (product: TProductCardWithPosition) => void;
	/** Callback when media carousel changes */
	onMediaChange: (product: TProduct, index: number) => void;
	/** Callback when descriptors are hovered */
	onDescriptorsHover: (length: number) => void;
	/** Optional callback when info/more details button is clicked */
	onInfoClick?: (params: TProductInfoClickParams) => void;
	/** Whether the product is a multi-variant combo product */
	isMultiVariantComboProduct: boolean;
	/** If its a bot */
	isBot?: boolean;
};

/**
 * Product card tracking event types
 */
export type TProductCardEvents = 'MORE_DETAILS' | 'CHECK_AVAILABILITY';
