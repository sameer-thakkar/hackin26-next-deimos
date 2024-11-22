import { ElementType } from 'react';

import { TProductCardDataV2 } from '../miniProductCard/types';

export type TProps = {
	fetchMore: ({ pageNumber }: { pageNumber?: number }) => void;
	cardComponent: ElementType;
	productCardsData: TProductCardDataV2[];
	hasMore: boolean;
	loadMoreBtn: boolean;
	cityCode: string;
	filterApplied: boolean;
};
