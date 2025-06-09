// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import type { TLanguageCode } from '@headout/aqua';
import { HorizontalProductCardDweb } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardDweb';
import type { TProduct } from '@headout/espeon/types';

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

const DATA_SECTION_MAP = {
	details: 'More Details',
	media: 'Card Image',
	'pricing-cta': 'CTA',
};

interface Props {
	productCardInfo: TProduct;
	cityInfo: {
		cityCode: string;
		country: {
			displayName: string;
		};
		displayName: string;
		timeZone: string;
	};
	lang: string;
	hsid: any;
	currenciesMap: Record<string, TCurrency>;
	currentCityCode: string;
	productCardPosition: number;
	//ttd pinned card
	userPickPinnedCard?: boolean;
	showMetaLabel?: boolean;
	overrideDescriptors?: boolean;
	lineClampDefault?: number;
	pageType?: typeof PAGE_TYPE;
	collectionsInfo?: any;
	disableRatingsLabel?: boolean;
}

const FullWidthProductCardComponent = (props: Props) => {
	const [isTrackerInitialized, setIsTrackerInitialized] = useState(false);
	const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

	const {
		productCardInfo,
		lang,
		cityInfo,
		currentCityCode,
		userPickPinnedCard = false,
		currenciesMap,
		productCardPosition,
		showMetaLabel = true,
		overrideDescriptors = false,
		lineClampDefault,
		pageType = PAGE_TYPE.COLLECTION,
		collectionsInfo,
		disableRatingsLabel = false,
	} = props;

	const { id: productId, productURL } = productCardInfo;
	const {
		cityCode: productCityCode,
		displayName: cityDisplayName,
		country,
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
			const { ratings: { value: averageRating } = {} } = productCardInfo;

			const { id: collectionId, name: collectionName } =
				collectionsInfo || {};

			eventsData = {
				...eventsData,
				...{
					[ANALYTICS_PROPERTIES.RANKING]: productCardPosition,
					// [ANALYTICS_PROPERTIES.PAGE_TYPE]:
					// 	PAGE_TYPE.DAY_TRIPS_COLLECTION,
					[ANALYTICS_PROPERTIES.SECTION]:
						COLLECTION_PAGE.CURATED_EXPERIENCES,
					[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]:
						productCardInfo.name,
					[ANALYTICS_PROPERTIES.CARD_TYPE]: LAYOUT_STYLE.FULL_WIDTH,
					[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
					[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
					[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
				},
			};
		}

		trackEvent(eventsData);
	};

	const trackMediaNavClicked = (index: number) => {
		trackEvent({
			eventName: 'Product Card Image Carousel Clicked',
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
			[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			[ANALYTICS_PROPERTIES.COUNTRY]: country?.displayName, // TODO: check if this is required, read from city store
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
		});
	};

	const trackDescriptorsHover = (descriptorsLength: number) => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
					.COLLECTION_CARD_DESCRIPTORS_HOVERED,
			'Number of descriptors shown': descriptorsLength,
		});
	};

	const handleClick: React.MouseEventHandler<HTMLDivElement> = event => {
		event.stopPropagation();
		event.preventDefault();

		const sectionElement = event.target.closest('[data-section]');

		if (sectionElement) {
			const dataSectionValue =
				sectionElement.getAttribute('data-section');
			const section = DATA_SECTION_MAP[dataSectionValue];

			trackCardContentClicked(section);
		} else {
			trackCardContentClicked();
		}

		const finalUrl =
			sectionElement?.getAttribute('data-section') === 'details'
				? `${clickUrl}?scrollTo=${strings.PP_HEADING_HIGHLIGHTS}`
				: clickUrl;

		window.open(finalUrl, '_blank');
	};

	useEffect(() => {
		if (!isTrackerInitialized) setIsTrackerInitialized(true);
	}, []);

	// TODO: check with @X1Zeth2X if this is required
	// if (!cityInfo) return null;

	return (
		<HorizontalProductCardDweb
			lang={lang as TLanguageCode}
			tour={productCardInfo}
			productUrl={clickUrl}
			city={cityInfo}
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
			onCtaClick={handleClick}
			onDescriptorsHover={trackDescriptorsHover}
			onSwiperChange={index => {
				if (currentMediaIndex !== index) {
					setCurrentMediaIndex(index);
					trackMediaNavClicked(index);
				}
			}}
			productCardPosition={productCardPosition}
			showMetaLabel={showMetaLabel}
			overrideDescriptors={overrideDescriptors}
			lineClampDefault={lineClampDefault}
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

const FullWidthProductCard = withRouter(
	connect(mapStateToProps)(FullWidthProductCardComponent),
);

export default FullWidthProductCard;
