import React, { useCallback, useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { useRouter, withRouter } from 'next/router';

import type { TLanguageCode } from '@headout/aqua';
import { HorizontalProductCardMweb } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardMweb';

import { trackEvent } from 'Utils/analytics';
import { getProductCardClickUrl } from 'Utils/productUtils';
import {
	getCity,
	getCurrenciesMap,
	getCurrentCityCode,
	getProductCard,
} from 'Utils/stateUtils';

import type { TCurrency } from 'ReduxTypes/generics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
	LAYOUT_STYLE,
} from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

interface Props {
	productCardInfo: any;
	cityInfo: {
		cityCode: string;
		country: {
			displayName: string;
		};
		displayName: string;
		timeZone: string;
	};
	lang: TLanguageCode;
	hsid: any;
	currentCityCode: string;
	currenciesMap: Record<string, TCurrency>;
	productCardPosition: number;
	// TTD pinned card
	userPickPinnedCard?: boolean;
	isDesktop?: boolean;
	showMetaLabel?: boolean;
	overrideDescriptors?: boolean;
	pageType?: typeof PAGE_TYPE;
	onInfoClick?: (productId: number) => void;
	disableRatingsLabel?: boolean;
}

const DATA_SECTION_MAP = {
	details: 'More Details',
	media: 'Media Swiper',
	pricing: 'Pricing Unit',
};

const CollectionProductCardComponent = (props: Props) => {
	const router = useRouter();
	const [isTrackerInitialized, setIsTrackerInitialized] = useState(false);
	const carouselImageTrackState = useRef(
		Array(props?.productCardInfo?.media?.productImages?.length ?? 0).map(
			() => false,
		),
	);

	const {
		productCardInfo: productCardInfoProps,
		lang,
		cityInfo,
		currentCityCode,
		userPickPinnedCard = false,
		currenciesMap,
		productCardPosition,
		onInfoClick,
		isDesktop = false,
		showMetaLabel = true,
		overrideDescriptors = false,
		pageType = PAGE_TYPE.COLLECTION,
		disableRatingsLabel = false,
	} = props;

	let productCardInfo = productCardInfoProps;

	const { id: productId, productURL } = productCardInfo;
	const {
		displayName: cityDisplayName,
		country,
		cityCode: productCityCode,
	} = cityInfo ?? {};

	const clickUrl =
		productURL ||
		getProductCardClickUrl({
			productCard: productCardInfo,
			paramLang: lang,
			paramCity:
				productCityCode !== currentCityCode ? currentCityCode : '',
		});

	const trackCardContentClicked = (section?: string) => {
		let eventsData = {
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
			[ANALYTICS_PROPERTIES.POSITION]: productCardPosition,
		};

		if (section) {
			eventsData['Card Area Clicked'] = section;
		}

		if (pageType === PAGE_TYPE.DAY_TRIPS_COLLECTION) {
			const {
				primaryCollection,
				ratings: { value: averageRating = 0 } = {},
			} = productCardInfo;

			const { id: collectionId, displayName: collectionName } =
				primaryCollection || {};

			eventsData = {
				...eventsData,
				...{
					[ANALYTICS_PROPERTIES.RANKING]: productCardPosition,
					[ANALYTICS_PROPERTIES.SECTION]:
						COLLECTION_PAGE.CURATED_EXPERIENCES,
					[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]:
						productCardInfo.name,
					[ANALYTICS_PROPERTIES.CARD_TYPE]: LAYOUT_STYLE.GRID,
					[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
					[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
					[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
				},
			};
		}

		trackEvent(eventsData);
	};

	const trackMediaSwiper = useCallback((index: number) => {
		if (carouselImageTrackState.current[index]) return;

		trackEvent({
			eventName: 'Product Card Image Carousel Clicked',
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
			[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			[ANALYTICS_PROPERTIES.COUNTRY]: country?.displayName,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
		});
		carouselImageTrackState.current[index] = true;
	}, []);

	const handleClick: React.MouseEventHandler<HTMLDivElement> = event => {
		event.stopPropagation();
		event.preventDefault();

		const target = event.target as HTMLDivElement;
		const sectionElement = target.closest('[data-section]');

		if (sectionElement) {
			const dataSectionValue =
				sectionElement.getAttribute('data-section');
			const section =
				// @ts-ignore
				dataSectionValue && DATA_SECTION_MAP[dataSectionValue];

			trackCardContentClicked(section);
		} else {
			trackCardContentClicked();
		}

		if (isDesktop) {
			window.open(clickUrl, '_blank');
		} else {
			router.push(`/tour/${productId}`, clickUrl);
		}
	};

	const handleMoreInfo: React.MouseEventHandler<
		HTMLButtonElement
	> = event => {
		event.stopPropagation();
		event.preventDefault();
		trackEvent({
			eventName: 'Product Card More Info Clicked',
			[ANALYTICS_PROPERTIES.POSITION]: productCardPosition,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
		});
		onInfoClick?.(productId);
	};

	useEffect(() => {
		if (!isTrackerInitialized) setIsTrackerInitialized(true);
	}, []);

	// if (!cityInfo) return null;

	return (
		<HorizontalProductCardMweb
			isDesktop={isDesktop}
			lang={lang as TLanguageCode}
			tour={productCardInfo}
			productUrl={clickUrl}
			currenciesMap={currenciesMap}
			isPinnedCard={userPickPinnedCard}
			labels={{
				mainCta: strings.CBB_CHECK_AVAIL,
				highlightsMoreDetails:
					strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS,
				ratingsNew: strings.CMN_NEW,
				pricing: {
					from: strings.FROM,
					offPercentage: strings.HOHO.OFF_PERCENT,
					cashbackText: strings.GET_CASHBACK,
				},
				more: strings.MORE,
				yourPick: strings.PRODUCT_CARD.YOUR_PICK,
				descriptors: {
					FREE_CANCELLATION: strings.PPD_FREE_CANCEL,
					EXTENDED_VALIDITY: strings.PPD_VALIDITY,
					INSTANT_CONFIRMATION: strings.PPD_INSTANT_CONFIRMATION,
					MOBILE_TICKET: strings.PPD_MOBILE_TICKET,
					DURATION: strings.DURATION,
					FLEXIBLE_DURATION: strings.PPD_FLEXIBLE_DURATION,
					FLEXIBLE_DURATION_LABEL: strings.FLEXIBLE_DURATION,
					AUDIO_GUIDE: strings.PPD_AUDIO_GUIDE,
					GUIDED_TOUR: strings.PPD_GUIDED_TOUR,
					TRANSFERS: strings.PPD_RETURN_TRANSFERS,
					HOTEL_PICKUP: strings.PPD_HOTEL_PICKUP,
					MEALS_INCLUDED: strings.PPD_MEALS_INCLUDED,
				},
				longDescriptorTexts: {
					FREE_CANCELLATION_HOURS:
						strings.FREE_CANCELLATION_BANNER
							.CANCELLATION_BEFORE_X_HOURS,
					FREE_CANCELLATION_DAYS:
						strings.FREE_CANCELLATION_BANNER
							.CANCELLATION_BEFORE_X_DAYS,
					EXTENDED_VALIDITY: strings.PPD_EXTENDED_VALIDITY,
					FLEXIBLE_DURATION: strings.PPD_FLEXIBLE_DURATION_SUBTEXT,
				},
			}}
			productCardPosition={productCardPosition}
			onCardClick={handleClick}
			onSwiperChange={trackMediaSwiper}
			showMetaLabel={showMetaLabel}
			overrideDescriptors={overrideDescriptors}
			onMoreInfoClick={onInfoClick ? handleMoreInfo : undefined}
			disableRatingsLabel={disableRatingsLabel}
		/>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		id,
		router: {
			query: { lang },
		},
	} = ownProps;

	const productCardInfo = getProductCard(state, id);
	const cityCode = productCardInfo?.['cityCode'];
	const cityInfo = getCity(state, cityCode);
	const currentCityCode = getCurrentCityCode(state);
	const currenciesMap = getCurrenciesMap(state);

	return {
		productCardInfo,
		cityInfo,
		lang,
		currentCityCode,
		currenciesMap,
	};
};

const CollectionProductCard = withRouter(
	connect(mapStateToProps)(CollectionProductCardComponent),
);

export default CollectionProductCard;
