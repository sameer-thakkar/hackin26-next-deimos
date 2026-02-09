import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TProductInfo } from '@headout/espeon/components/ProductCard';
import { ProductCard } from '@headout/espeon/components/ProductCard';
import Spark from '@headout/onix/web/ui/stroke/Spark';

import type { TProductCardWrapperProps } from 'Components/mobile/experiencesSection/types';

import {
	getCityParamForProductUrl,
	getDescriptorByType,
	getProductBoosters,
	getProductCardClickUrlV2,
} from 'Utils/productUtils';
import {
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentLanguageCode,
	getCurrentPage,
} from 'Utils/stateUtils';

import { DESCRIPTORS } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const ProductCardWrapper: React.FC<TProductCardWrapperProps> = ({
	id,
	showBooster,
	showDescriptors,
	productCardPosition,
	onCardView,
	trackCardClick,
}) => {
	const productData = useZStore(state => state.products[id]);
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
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
	const currenciesMap = useSelector(state => getCurrenciesMap(state));
	const currentLang = useSelector(state => getCurrentLanguageCode(state));
	const pageType = useSelector(state => getCurrentPage(state));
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
						productCard: productData,
						productCityDisplayName: primaryCity?.displayName ?? '',
						pageType,
				  })
				: { l1Booster: undefined, l2Booster: undefined },
		[showBooster, productData, primaryCity?.displayName, pageType],
	);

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
			labels={{
				new: strings.CMN_NEW,
				from: strings.FROM,
				offPercentage: strings.OFF_PERCENT,
				cashbackText: strings.PRODUCT_CARD.CASHBACK,
				priceVariesByGroupSize: strings.PRICE_VARIES_BY_GROUP_SIZE,
			}}
			currencyList={currenciesMap ? Object.values(currenciesMap) : []}
			l1Booster={
				l1Booster ?? hasFreeCancellationBooster
					? strings.PPD_FREE_CANCEL
					: undefined
			}
			l2Booster={l2Booster}
			descriptor={
				hasDescriptors
					? {
							label: strings.PPD_INSTANT_CONFIRMATION,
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
