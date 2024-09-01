// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { HorizontalProductCardDweb } from '@headout/espeon/components';

import { trackEvent } from 'Utils/analytics';
import { getProductCardClickUrl } from 'Utils/productUtils';
import {
	getCity,
	getCurrenciesMap,
	getCurrentCityCode,
	getProductCard,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

interface Props {
	productCardInfo: any;
	cityInfo: object;
	lang: string;
	hsid: any;
	currenciesMap: object;
	productData?: any;
	currentCityCode: string;
	//ttd pinned card
	userPickPinnedCard?: boolean;
}

const FullWidthProductCardComponent = (props: Props) => {
	const {
		productCardInfo,
		lang,
		cityInfo,
		currentCityCode,
		userPickPinnedCard = false,
		currenciesMap,
	} = props;

	const { id: productId, productURL } = productCardInfo;

	const trackCardContentClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.TGID]: Number(productId),
		});
	};

	const trackMediaNavClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.VIDEO.PRODUCT_CARD_IMAGE_VIEWED,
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

	const handleClick = (event: Event) => {
		event.stopPropagation();
		event.preventDefault();
		trackCardContentClicked();

		const { cityCode: productCityCode } = cityInfo;
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
				paramCity:
					productCityCode !== currentCityCode ? currentCityCode : '',
			});

		window.open(clickUrl, '_blank');
	};

	return (
		<HorizontalProductCardDweb
			lang={lang}
			tour={productCardInfo}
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
			onCardClick={handleClick}
			onCtaClick={handleClick}
			onDescriptorsHover={trackDescriptorsHover}
			onMediaNavClick={trackMediaNavClicked}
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
