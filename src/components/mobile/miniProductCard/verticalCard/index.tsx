import type { MouseEvent } from 'react';
import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/router';

// eslint-disable-next-line import/namespace
import { Text } from '@headout/eevee';

import Image from 'Components/common/image';
import PriceBlock from 'Components/common/priceBlock';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import type { MCrossSellRecommendations } from 'Utils/crossSell/types';
import { getLocalizedCount } from 'Utils/localizationUtils';
import {
	getCityParamForProductUrl,
	getProductCardClickUrl,
	getProductCardClickUrlV2,
} from 'Utils/productUtils';
import {
	getCurrentCityCode,
	getCurrentLanguageCode,
	getProductCard,
} from 'Utils/stateUtils';

import type { TMedia } from 'ReduxTypes/generics';
import { MediaSourceType, MediaType } from 'ReduxTypes/generics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Ratings from './ratings';
import { miniVerticalCardStyles } from './styles';
import { type TProps } from './types';

const MiniVerticalCard = (props: TProps) => {
	const {
		id,
		medias,
		displayName,
		listingPrice,
		primaryCollection,
		primaryCategory,
		primarySubCategory,
		primaryCity,
		urlSlug,
		index,
		parentIdenfitier,
		ratings,
		cardType,
		collectionRanking,
		trackUserIntent,
	} = props;
	const { url: imageUrl, metadata } = medias[0] ?? {};
	const altText = metadata?.altText;
	const isFirstImage = false;
	const isFirstIndex = false;
	const { currentCityCode, currentLanguage } = useSelector(state => ({
		currentCityCode: getCurrentCityCode(state),
		currentLanguage: getCurrentLanguageCode(state),
	}));

	const paramCity = getCityParamForProductUrl({
		currentCityCode,
		primaryCityCode: primaryCity?.code,
	});
	const productUrl = getProductCardClickUrlV2({ urlSlug, paramCity });
	const router = useRouter();
	const productCardRef = useRef<HTMLDivElement>(null);
	const isOnScreen = useOnScreen({
		ref: productCardRef,
		options: {
			threshold: 0.5,
		},
	});
	useEffect(() => {
		if (id && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.SECTION]: parentIdenfitier,
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.CITY]: primaryCity?.code,
			});
		}
	}, [isOnScreen, id, index, primaryCity?.code, parentIdenfitier]);

	const classes = miniVerticalCardStyles();
	const sendAnalyticsEvent = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: primaryCategory?.displayName,
			[ANALYTICS_PROPERTIES.CITY]: primaryCity?.code,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: primaryCollection?.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				primaryCollection?.displayName,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: primarySubCategory?.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
				primarySubCategory?.displayName,
			[ANALYTICS_PROPERTIES.POSITION]: index,
			[ANALYTICS_PROPERTIES.SECTION]: parentIdenfitier,
			[ANALYTICS_PROPERTIES.RANKING]: index! + 1,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: cardType,
			...(collectionRanking !== undefined && {
				[ANALYTICS_PROPERTIES.COLLECTION_RANKING]: collectionRanking,
			}),
		});
	};
	const onCardClick = (e: MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
		e.preventDefault();
		trackUserIntent?.();
		sendAnalyticsEvent();
		router.push(productUrl);
	};
	return (
		<div
			data-qa-marker='qaid-mini-vertical-card-container'
			onClick={onCardClick}
			className={classes.container}
		>
			<div
				className={classes.mediaContainer}
				data-qa-marker='qaid-mini-vertical-card-product-image'
			>
				<Image
					src={imageUrl}
					alt={altText || ''}
					width={156}
					height={98}
					{...(isFirstImage
						? {
								priority: true,
								fetchPriority: 'high',
						  }
						: {})}
					{...(!isFirstIndex && {
						loading: 'lazy',
					})}
					{...(!isFirstImage && {
						placeholder: 'blur',
					})}
					density={2.5}
				/>
			</div>
			<div className={classes.contentContainer}>
				<div
					className={classes.ratingContainer}
					data-qa-marker='qaid-mini-vertical-card-ratings'
				>
					<Ratings
						ratings={{
							count: getLocalizedCount(
								ratings.count,
								currentLanguage,
							),
							value: ratings.value,
						}}
					/>
				</div>
				<Link
					prefetch={false}
					href={productUrl}
					passHref
					legacyBehavior
					data-qa-marker='qaid-mini-vertical-card-product-link'
				>
					<Text
						className={classes.title}
						lineClamp={3}
						marginBottom={'space.6'}
					>
						{displayName}
					</Text>
				</Link>
				<div
					className={classes.priceContainer}
					data-qa-marker='qaid-mini-vertical-card-price-block'
				>
					<PriceBlock
						listingPrice={listingPrice}
						newDiscountTag={true}
						showSavings={true}
						showBestDiscount
					/>
				</div>
			</div>
		</div>
	);
};

export const MiniVerticalCardWithV1Data = ({
	id,
	...rest
}: {
	id: number;
	index: number;
	parentIdenfitier?: string;
	cardType?: string;
}) => {
	const productCardData: MCrossSellRecommendations.IProduct = useSelector(
		state => getProductCard(state, id),
	);
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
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
	const currentLanguage = useSelector(state => getCurrentLanguageCode(state));
	const currentProductUrl = getProductCardClickUrl({
		productCard: productCardData,
		paramLang: currentLanguage,
		paramCity:
			getCityParamForProductUrl({
				currentCityCode,
				primaryCityCode: cityCode,
			}) ?? '',
	});
	const cardData = {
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
	};

	return <MiniVerticalCard {...cardData} {...rest} />;
};

export default MiniVerticalCard;
