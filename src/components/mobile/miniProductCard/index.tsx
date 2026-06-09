import React, { useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	EOrientation,
	MiniProductCard as EspeonMiniProductCard,
} from '@headout/espeon/components/MiniProductCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	getCityParamForProductUrl,
	getProductCardClickUrlV2,
} from 'Utils/productUtils';
import { getCurrenciesMap, getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';

import type { TMiniProductCardProps } from './types';

const MiniProductCard: React.FC<TMiniProductCardProps> = ({
	medias,
	listingPrice,
	displayName,
	urlSlug,
	id,
	primaryCollection,
	primaryCategory,
	primarySubCategory,
	primaryCity,
	index,
	ratings,
	parentIdentifier,
	cardType,
	collectionRanking,
	trackUserIntent,
	orientation = EOrientation.Horizontal,
	enableProductCardViewEvent = true,
}) => {
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const currentLang = useAppSelector(getCurrentLanguageCode);
	const currenciesMap = useAppSelector(getCurrenciesMap);
	const router = useRouter();

	const paramCity = useMemo(
		() =>
			getCityParamForProductUrl({
				currentCityCode,
				primaryCityCode: primaryCity?.code,
			}),
		[currentCityCode, primaryCity?.code],
	);

	const productUrl = useMemo(
		() => getProductCardClickUrlV2({ urlSlug, paramCity }),
		[urlSlug, paramCity],
	);

	const productProps = useMemo(
		() => ({
			id,
			displayName,
			ratings: {
				count: ratings.count || 0,
				value: ratings.value || 0,
			},
			medias,
			listingPrice,
			urlSlug,
		}),
		[
			id,
			displayName,
			ratings.count,
			ratings.value,
			medias,
			listingPrice,
			urlSlug,
		],
	);

	const labelsProps = {
		new: intl.t('CMN_NEW'),
		from: intl.t('FROM'),
		offPercentage: intl.t('OFF_PERCENT'),
		cashbackText: intl.t('PRODUCT_CARD.CASHBACK'),
		priceVariesByGroupSize: intl.t('PRICE_VARIES_BY_GROUP_SIZE'),
	};

	const currencyList = useMemo(
		() => (currenciesMap ? Object.values(currenciesMap) : []),
		[currenciesMap],
	);

	const handleClick = useCallback(() => {
		router.push(productUrl);
	}, [router, productUrl]);

	const commonAnalyticsProperties = useMemo(
		() => ({
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.CITY]: primaryCity?.code,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: primaryCollection?.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				primaryCollection?.displayName,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: primarySubCategory?.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
				primarySubCategory?.displayName,
			[ANALYTICS_PROPERTIES.POSITION]: index,
			[ANALYTICS_PROPERTIES.SECTION]: parentIdentifier,
			[ANALYTICS_PROPERTIES.RANKING]: index! + 1,
			[ANALYTICS_PROPERTIES.CARD_TYPE]:
				cardType || PRODUCT_CARD_TYPE.STANDARD,
			...(collectionRanking !== undefined && {
				[ANALYTICS_PROPERTIES.COLLECTION_RANKING]: collectionRanking,
			}),
		}),
		[
			id,
			primaryCity?.code,
			primaryCollection?.id,
			primaryCollection?.displayName,
			primarySubCategory?.id,
			primarySubCategory?.displayName,
			index,
			parentIdentifier,
			cardType,
			collectionRanking,
		],
	);

	const trackCardClick = useCallback(() => {
		trackUserIntent?.();
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			...commonAnalyticsProperties,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: primaryCategory?.displayName,
		});
	}, [
		trackUserIntent,
		commonAnalyticsProperties,
		displayName,
		primaryCategory?.id,
		primaryCategory?.displayName,
	]);

	const trackCardView = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
			...commonAnalyticsProperties,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: primaryCategory?.displayName,
		});
	}, [commonAnalyticsProperties]);

	const trackingContextProps = useMemo(
		() => ({
			onCardClick: trackCardClick,
			...(enableProductCardViewEvent && {
				onCardView: trackCardView,
			}),
		}),
		[trackCardClick, trackCardView, enableProductCardViewEvent],
	);

	return (
		<EspeonMiniProductCard
			product={productProps}
			orientation={orientation}
			lang={currentLang}
			labels={labelsProps}
			currencyList={currencyList}
			index={index}
			onClick={handleClick}
			trackingContext={trackingContextProps}
		/>
	);
};

export default MiniProductCard;
