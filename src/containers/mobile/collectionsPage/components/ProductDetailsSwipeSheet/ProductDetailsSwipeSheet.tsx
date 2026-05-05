import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import { ProductDetailsSwipeSheet as EspeonProductDetailsSwipeSheet } from '@headout/espeon/components/ProductDetailsSwipeSheet';
import { getLanguage } from '@headout/espeon/constants/localisation';

import { getProductCardClickUrl } from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/utils';

import {
	getBasicStageFromFlowType,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import type { TProductDetailsSwipeSheetProps } from './types';

export const ProductDetailsSwipeSheet = ({
	productId,
	lang,
	open,
	setOpen,
}: TProductDetailsSwipeSheetProps) => {
	const router = useRouter();

	// Fetch product from Zustand
	const product = useZStore(state => state.products[productId ?? '']);

	// Fetch data from Redux
	const currenciesMap = useSelector(getCurrenciesMap);

	// Early return if product not found
	if (!product) {
		return null;
	}

	const clickUrl = getProductCardClickUrl({ product });
	const handleCtaClick = () => {
		const isMultiVariantComboProduct = Boolean(
			product.multiVariant && product.combo,
		);
		if (isMultiVariantComboProduct) {
			router.push({
				pathname: clickUrl,
				query: { scrollTo: strings.PP_HEADING_VARIANT_SECTION },
			});
		} else {
			const stage = getBasicStageFromFlowType(product?.flowType || '');
			const bookingFlowUrl = getBookingFlowUrl({
				id: product.id,
				lang,
				stage,
				flowType: product?.flowType,
			});
			window.location.href = bookingFlowUrl;
		}
	};

	const handleHighlightsMoreDetailsClick = () => {
		router.push({
			pathname: clickUrl,
			query: { scrollTo: strings.PP_HEADING_HIGHLIGHTS },
		});
	};

	return (
		<EspeonProductDetailsSwipeSheet
			product={product}
			lang={getLanguage(lang)}
			currenciesMap={currenciesMap}
			open={open}
			setOpen={setOpen}
			labels={{
				pricing: {
					from: strings.FROM,
					offPercentage: strings.OFF_PERCENT,
					cashbackText: strings.GET_CASHBACK,
				},
				close: strings.CLOSE,
				highlightsMoreDetails:
					strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS,
				mainCta: strings.CBB_CHECK_AVAIL,
				discount: strings.OFF_PERCENT,
			}}
			onCtaClick={handleCtaClick}
			onHighlightsCtaClick={handleHighlightsMoreDetailsClick}
		/>
	);
};
