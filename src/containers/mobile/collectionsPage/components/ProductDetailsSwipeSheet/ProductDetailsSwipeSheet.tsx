import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TLanguageCode } from '@headout/aqua';
import { ProductDetailsSwipeSheet as EspeonProductDetailsSwipeSheet } from '@headout/espeon/components/ProductDetailsSwipeSheet';

import { getProductCardClickUrl } from 'Utils/productUtils';
import { getCurrenciesMap, getCurrentCityCode } from 'Utils/stateUtils';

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
	const currentCityCode = useSelector(getCurrentCityCode);

	// Early return if product not found
	if (!product) {
		return null;
	}

	const productCityCode = product.primaryCity?.code;

	const handleCtaClick = () => {
		const clickUrl = getProductCardClickUrl({
			productCard: product,
			paramLang: lang,
			paramCity:
				productCityCode !== currentCityCode ? currentCityCode : '',
		});

		router.push(clickUrl);
	};

	return (
		<EspeonProductDetailsSwipeSheet
			product={product}
			lang={lang as TLanguageCode}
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
		/>
	);
};
