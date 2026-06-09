import React, { useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TProductInfo } from '@headout/espeon/components/ProductCard';
import { ProductCard } from '@headout/espeon/components/ProductCard';
import Spark from '@headout/onix/web/ui/stroke/Spark';

import type { TProductCardWrapperProps } from 'Components/mobile/experiencesSection/types';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getIntlProductCardLabels } from 'Utils/productCardIntlUtils';
import {
	getCityParamForProductUrl,
	getDescriptorByType,
	getProductBoosters,
	getProductCardClickUrlV2,
} from 'Utils/productUtils';
import {
	getCurrenciesMap,
	getCurrentLanguageCode,
	getCurrentPage,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DESCRIPTORS } from 'Constants/constants';

export const ProductCardWrapper: React.FC<TProductCardWrapperProps> = ({
	id,
	showBooster,
	showDescriptors,
	productCardPosition,
	onCardView,
	trackCardClick,
}) => {
	const intl = useIntlAdapter();
	const productData = useZStore(state => state.products[id]);
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const paramCity = getCityParamForProductUrl({
		currentCityCode,
		primaryCityCode: productData?.primaryCity?.code,
	});
	const productUrl = getProductCardClickUrlV2({
		urlSlug: productData?.urlSlug,
		paramCity,
	});
	const {
		listingPrice,
		descriptors,
		displayName,
		ratings,
		primaryCity,
		primaryCollection,
		primaryCategory,
		urlSlug,
	} = productData;
	const hasInstantConfirmation =
		getDescriptorByType({
			descriptorType: DESCRIPTORS.INSTANT_CONFIRMATION,
			descriptors: descriptors as any,
		}) || false;
	const hasDescriptors =
		showDescriptors && !!listingPrice && hasInstantConfirmation;
	const productImages = useMemo(
		() =>
			productData?.medias?.filter(
				(mediaObj: any) => mediaObj.type === 'IMAGE',
			) ?? [],
		[productData?.medias],
	);
	const currenciesMap = useAppSelector(state => getCurrenciesMap(state));
	const currentLang = useAppSelector(state => getCurrentLanguageCode(state));
	const pageType = useAppSelector(state => getCurrentPage(state));
	const router = useRouter();

	const cardData = useMemo(
		() => ({
			id,
			displayName,
			ratings: {
				count: ratings?.count,
				value: ratings?.value,
			},
			medias: productImages,
			listingPrice,
			urlSlug,
		}),
		[id, displayName, ratings, productImages, listingPrice, urlSlug],
	);

	const hasFreeCancellationBooster = useMemo(
		() =>
			getDescriptorByType({
				descriptorType: DESCRIPTORS.FREE_CANCELLATION,
				descriptors: descriptors as any,
			}) || false,
		[descriptors],
	);

	const { l1Booster, l2Booster } = useMemo(
		() =>
			showBooster
				? getProductBoosters({
						intl,
						productCard: productData,
						productCityDisplayName: primaryCity?.displayName ?? '',
						pageType,
				  })
				: { l1Booster: undefined, l2Booster: undefined },
		[showBooster, intl, productData, primaryCity?.displayName, pageType],
	);
	const labels = useMemo(
		() =>
			getIntlProductCardLabels(intl, {
				includePriceVariesByGroupSize: true,
			}),
		[intl],
	);
	const descriptorLabel = intl.t('PPD_INSTANT_CONFIRMATION');
	const freeCancellationLabel = intl.t('PPD_FREE_CANCEL');

	const handleOnClick = useCallback(
		(product: TProductInfo) => {
			trackCardClick?.({
				id: product.id,
				cardData: {
					name: product.displayName,
					cityCode: primaryCity?.code ?? '',
					primaryCollection: {
						id: primaryCollection?.id?.toString() ?? '',
					},
					primaryCategory: {
						id: primaryCategory?.id?.toString() ?? '',
					},
				},
			});
			router.push(productUrl);
		},
		[
			trackCardClick,
			router,
			productUrl,
			primaryCity?.code,
			primaryCollection?.id,
			primaryCategory?.id,
		],
	);

	const handleOnCardView = useCallback(
		(product: TProductInfo) => {
			onCardView?.({
				id: product.id,
				cardData: {
					name: product.displayName,
					cityCode: primaryCity?.code ?? '',
					primaryCollection: {
						id: primaryCollection?.id?.toString() ?? '',
					},
					primaryCategory: {
						id: primaryCategory?.id?.toString() ?? '',
					},
				},
			});
		},
		[
			onCardView,
			primaryCity?.code,
			primaryCollection?.id,
			primaryCategory?.id,
		],
	);

	return (
		<ProductCard
			productCardPosition={productCardPosition}
			product={cardData}
			lang={currentLang}
			labels={labels}
			currencyList={currenciesMap ? Object.values(currenciesMap) : []}
			l1Booster={
				l1Booster ??
				(hasFreeCancellationBooster ? freeCancellationLabel : undefined)
			}
			l2Booster={l2Booster}
			descriptor={
				hasDescriptors
					? {
							label: descriptorLabel,
							icon: Spark,
					  }
					: undefined
			}
			onClick={handleOnClick}
			trackingContext={{
				onCardView: handleOnCardView,
			}}
		/>
	);
};
