import React, { useMemo } from 'react';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import { ProductDetailsSwipeSheet as EspeonProductDetailsSwipeSheet } from '@headout/espeon/components/ProductDetailsSwipeSheet';
import { getLanguage } from '@headout/espeon/constants/localisation';

import { PRODUCT_CARD_EVENTS } from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/constants';
import {
	getProductCardClickUrl,
	trackProductCardEvent,
} from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/utils';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getBasicStageFromFlowType,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getProductDetailsSwipeSheetLabels } from './intlAdapter';
import type { TProductDetailsSwipeSheetProps } from './types';

export const ProductDetailsSwipeSheet = ({
	productId,
	lang,
	open,
	setOpen,
	trackingContext,
}: TProductDetailsSwipeSheetProps) => {
	const { position, hasBooster, boosterVolume } = trackingContext ?? {};
	const router = useRouter();
	const intl = useIntlAdapter();

	// Fetch product from Zustand
	const product = useZStore(state => state.products[productId ?? '']);

	// Fetch data from Redux
	const currenciesMap = useAppSelector(getCurrenciesMap);
	const labels = useMemo(
		() => getProductDetailsSwipeSheetLabels(intl),
		[intl],
	);

	// Early return if product not found
	if (!product) {
		return null;
	}

	const getClickUrl = () => getProductCardClickUrl({ product });

	const handleCtaClick = () => {
		const clickUrl = getClickUrl();
		const isMultiVariantComboProduct = Boolean(
			product.multiVariant && product.combo,
		);

		trackProductCardEvent({
			eventType: PRODUCT_CARD_EVENTS.CHECK_AVAILABILITY,
			productCardInfo: product,
			productCardPosition: position,
			lang,
			hasBooster,
			boosterVolume,
		});

		if (isMultiVariantComboProduct) {
			router.push({
				pathname: clickUrl,
				query: { scrollTo: intl.t('PP_HEADING_VARIANT_SECTION') },
			});
			return;
		}

		window.location.href = getBookingFlowUrl({
			id: product.id,
			lang,
			stage: getBasicStageFromFlowType(product?.flowType || ''),
			flowType: product?.flowType,
		});
	};

	const handleHighlightsMoreDetailsClick = () => {
		trackProductCardEvent({
			eventType: PRODUCT_CARD_EVENTS.MORE_DETAILS,
			productCardInfo: product,
			productCardPosition: position,
			lang,
			hasBooster,
			boosterVolume,
		});

		router.push({
			pathname: getClickUrl(),
			query: { scrollTo: intl.t('PP_HEADING_HIGHLIGHTS') },
		});
	};

	return (
		<EspeonProductDetailsSwipeSheet
			product={product}
			lang={getLanguage(lang)}
			currenciesMap={currenciesMap}
			open={open}
			setOpen={setOpen}
			labels={labels}
			onCtaClick={handleCtaClick}
			onHighlightsCtaClick={handleHighlightsMoreDetailsClick}
		/>
	);
};
