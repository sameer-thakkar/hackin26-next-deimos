import React, { useMemo } from 'react';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { EOrientation } from '@headout/espeon/components/MiniProductCard';

import MiniProductCard from 'Components/mobile/miniProductCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import type { MCrossSellRecommendations } from 'Utils/crossSell/types';
import {
	getCityParamForProductUrl,
	getProductCardClickUrl,
} from 'Utils/productUtils';
import { getCurrentLanguageCode, getProductCard } from 'Utils/stateUtils';

import type { TMedia } from 'ReduxTypes/generics';
import { MediaSourceType, MediaType } from 'ReduxTypes/generics';

import type { TMiniProductCardProps } from '../types';

const MiniVerticalCard = (props: TMiniProductCardProps) => {
	return <MiniProductCard {...props} orientation={EOrientation.Vertical} />;
};

export const MiniVerticalCardFromId = ({
	id,
	...rest
}: {
	id: number;
	index: number;
	parentIdentifier?: string;
	cardType?: string;
	enableProductCardViewEvent?: boolean;
}) => {
	const productCardData: MCrossSellRecommendations.IProduct = useAppSelector(
		state => getProductCard(state, id),
	);
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const {
		media,
		name,
		listingPrice,
		primaryCollection,
		primaryCategory,
		primarySubCategory,
		cityCode,
		ratingCount,
		averageRating,
		showRatings,
	} = productCardData;

	let medias: TMedia<MediaType.IMAGE>[] = media.productImages.map(
		({ url, altText, credit }) => ({
			type: MediaType.IMAGE,
			url: url,
			mediaType: MediaType.IMAGE,
			metaData: {
				altText,
				uploadDate: '',
			},
			info: {
				sourceType: MediaSourceType.IN_HOUSE,
				credit,
			},
		}),
	);
	const currentLanguage = useAppSelector(state =>
		getCurrentLanguageCode(state),
	);
	const currentProductUrl = useMemo(
		() =>
			getProductCardClickUrl({
				productCard: productCardData,
				paramLang: currentLanguage,
				paramCity:
					getCityParamForProductUrl({
						currentCityCode,
						primaryCityCode: cityCode,
					}) ?? '',
			}),
		[productCardData, currentLanguage, currentCityCode, cityCode],
	);

	const cardData = useMemo(
		() => ({
			id,
			displayName: name,
			medias,
			listingPrice,
			primaryCollection,
			primaryCategory,
			primarySubCategory,
			primaryCity: {
				code: cityCode,
				displayName: '',
			},
			urlSlug: currentProductUrl,
			ratings: {
				count: showRatings ? ratingCount : 0,
				value: showRatings ? averageRating : 0,
			},
		}),
		[
			id,
			name,
			medias,
			listingPrice,
			primaryCollection,
			primaryCategory,
			primarySubCategory,
			cityCode,
			currentProductUrl,
			showRatings,
			ratingCount,
			averageRating,
		],
	);

	return <MiniVerticalCard {...cardData} {...rest} />;
};

export default MiniVerticalCard;
