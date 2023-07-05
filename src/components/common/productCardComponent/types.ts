import { CollectionVideo } from 'Containers/mobile/collectionsPage';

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
	video?: CollectionVideo;
	cardIndex?: number;
	carousel?: boolean;
};
