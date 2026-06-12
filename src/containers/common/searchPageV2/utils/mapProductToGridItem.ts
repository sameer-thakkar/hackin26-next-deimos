import type { TProduct } from 'Zustand/entityTypes/product';

import type { TProductInfo } from '@headout/espeon/components/ProductCard';
import type { TProductCardGridItem } from '@headout/espeon/components/ProductCardGrid';

import { cancellationDescriptorLabelStyle } from 'Containers/common/searchPageV2/styles';
import type { TMapProductToGridItemProps } from 'Containers/common/searchPageV2/types';

import type { TProductDescriptor } from 'Components/common/descriptors/interface';

import { openLink } from 'Utils/navigationUtils';
import { extractProductCardDescriptors } from 'Utils/productCardDescriptorUtils';
import {
	getCityParamForProductUrl,
	getProductCardClickUrlV2,
} from 'Utils/productUtils';

const mapProductToInfo = (product: TProduct): TProductInfo => ({
	id: product.id,
	displayName: product.displayName,
	ratings: {
		count: product.ratings?.count ?? 0,
		value: product.ratings?.value ?? 0,
	},
	medias: (product.medias ?? []).filter(m => m.type === 'IMAGE'),
	listingPrice: product.listingPrice,
	urlSlug: product.urlSlug,
});

export const mapProductToGridItem = ({
	product,
	index,
	currentCityCode,
	isMobile,
	onClick,
	searchMode,
	productCardType,
}: TMapProductToGridItemProps): TProductCardGridItem => {
	const paramCity = getCityParamForProductUrl({
		currentCityCode: currentCityCode,
		primaryCityCode: product.primaryCity?.code,
	});
	const href = getProductCardClickUrlV2({
		urlSlug: product.urlSlug,
		paramCity,
	});

	return {
		product: mapProductToInfo(product),
		descriptor: extractProductCardDescriptors({
			descriptors: product.descriptors as TProductDescriptor[],
			cancellationLabelClassName: cancellationDescriptorLabelStyle({
				productCardType,
			}),
		}),
		href,
		onClick: () => {
			onClick?.(product, index);
			openLink(href, isMobile);
		},
		...(searchMode === 'worldwide' &&
			product.primaryCity?.displayName && {
				l2Booster: product.primaryCity.displayName,
			}),
	};
};

export { mapProductToInfo };
