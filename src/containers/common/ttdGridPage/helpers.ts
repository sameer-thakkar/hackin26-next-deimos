import type { TProductCardGridItem } from '@headout/espeon/components/ProductCardGrid';

import type { TMapProductToGridItemParams } from 'Containers/common/ttdGridPage/types';

import type { TProductDescriptor } from 'Components/common/descriptors/interface';

import {
	getBasicStageFromFlowType,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { extractProductCardDescriptors } from 'Utils/productCardDescriptorUtils';

export const getTTDGridBookingUrl = ({
	productId,
	flowType,
	lang,
	currency,
}: {
	productId: number;
	flowType?: string;
	lang: string;
	currency?: string;
}) => {
	const stage = getBasicStageFromFlowType(flowType || '');

	return getBookingFlowUrl({
		id: productId,
		lang,
		stage,
		...(currency && { currencyCode: currency }),
	});
};

export const mapProductToGridItem = ({
	product,
	highlightedProductId,
	onCardClick,
	intl,
	bookingUrl,
}: TMapProductToGridItemParams): TProductCardGridItem => {
	const isHighlighted = product.id === highlightedProductId;

	return {
		product: {
			id: product.id,
			displayName: product.displayName,
			ratings: product.ratings ?? { count: 0, value: 0 },
			medias: product.medias ?? [],
			listingPrice: product.listingPrice,
			urlSlug: product.urlSlug,
		},
		descriptor: extractProductCardDescriptors({
			descriptors: product.descriptors as TProductDescriptor[],
		}),
		l1Booster: isHighlighted ? intl.t('PRODUCT_CARD.YOUR_PICK') : undefined,
		href: bookingUrl,
		onClick: onCardClick,
		isHighlighted,
	};
};
