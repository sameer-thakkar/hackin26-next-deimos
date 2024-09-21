import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { useRouter, withRouter } from 'next/router';

import { TLanguageCode } from '@headout/aqua';
import { HorizontalProductCardMweb } from '@headout/espeon/components';

import { trackEvent } from 'Utils/analytics';
import { getProductCardClickUrl } from 'Utils/productUtils';
import {
	getCity,
	getCurrenciesMap,
	getCurrentCityCode,
	getProductCard,
} from 'Utils/stateUtils';

import { TCurrency } from 'ReduxTypes/generics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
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
}

const DATA_SECTION_MAP = {
	details: 'More Details',
	media: 'Media Swiper',
	pricing: 'Pricing Unit',
};

const CollectionProductCardComponent = (props: Props) => {
	const router = useRouter();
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
	} = props;

	const { id: productId, productURL } = productCardInfo;
	const { displayName: cityDisplayName, country } = cityInfo ?? {};

	const trackCardContentClicked = (section?: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.POSITION]: productCardPosition,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
			...(section && {
				'Card Area Clicked': section,
			}),
		});
	};

	const trackMediaSwiper = (index: number) => {
		trackEvent({
			eventName: 'Product Card Image Carousel Clicked',
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
			[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			[ANALYTICS_PROPERTIES.COUNTRY]: country.displayName,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
		});
	};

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

		const { cityCode: productCityCode } = cityInfo;
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
				paramCity:
					productCityCode !== currentCityCode ? currentCityCode : '',
			});

		router.push(clickUrl);
	};

	useEffect(() => {
		if (!isTrackerInitialized) setIsTrackerInitialized(true);
	}, []);

	if (!cityInfo) return null;

	return (
		<HorizontalProductCardMweb
			lang={lang as TLanguageCode}
			tour={productCardInfo}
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
			onSwiperChange={index => {
				if (currentMediaIndex !== index) {
					setCurrentMediaIndex(index);
					trackMediaSwiper(index);
				}
			}}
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
