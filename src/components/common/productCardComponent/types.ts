import type { RefObject } from 'react';

import type { TCollectionVideo } from 'Containers/mobile/collectionsPage/types';

export type Props = {
	id: string | number;
	cardData?: any;
	priority?: boolean;
	verticalGapBetweenCard?: boolean;
	isProductPage?: boolean;
	className?: string;
	isComparisonTable?: boolean;
	isPinnedCard?: boolean;
	isRecentlyViewed?: boolean;
	fullWidthCards?: boolean;
	isTopPicks?: boolean;
	video?: TCollectionVideo;
	cardIndex?: number;
	carousel?: boolean;
	productCardRef?: RefObject<HTMLDivElement>;
	isProductCardActive?: boolean;
	isCardInCarousel?: boolean;
	isOnProductCardGrid?: boolean;
	parentIdentifier?: string;
	updateActiveProductCard?: (activeCardIdentifier: string | null) => void;
	updateProductCardQueue?: (
		productCardUniqueIdentifier: string | null,
	) => void;
	highlightedCard?: boolean;
	onCardVisible?: (args: {
		id: string | number;
		cardIndex: number;
		cardData: any;
	}) => void;
	sectionDataPayload?: Record<string, any>;
	showUpdatedProductCard?: boolean;
	transformProductCard?: (
		productCard: Record<string, any>,
	) => Record<string, any>;
	showBooster?: boolean;
	showDescriptors?: boolean;
	dataQAMarker?: string;
	customHandleClick?: () => void;
	isVisibleInCarousel?: boolean;
};

export type TResolvedProductCardProps = Props & {
	productCard: any;
	productCityCode?: string;
	pageType: string;
	currentLang: string;
	currenciesMap: Record<string, any>;
	productCity?: any;
};
