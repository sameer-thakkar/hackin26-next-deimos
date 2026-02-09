// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import type { TLanguageCode } from '@headout/aqua';
import { HorizontalProductCardDweb } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardDweb';
import type { TProduct } from '@headout/espeon/types';

import { trackEvent } from 'Utils/analytics';
import {
	getBasicStageFromFlowType,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import {
	getProductCardLabels,
	PRODUCT_CARD_EVENTS,
	trackProductCardEvent,
} from 'Utils/CollectionProductCardUtils';
import { checkIsDexTGID } from 'Utils/dex/dexUtils';
import { getProductBoosters } from 'Utils/productBoostersUtils';
import { getProductCardClickUrl } from 'Utils/productUtils';
import type { TProductBoostersExperimentBucket } from 'Utils/stateUtils';
import {
	getCity,
	getCurrenciesMap,
	getCurrentCityCode,
	getProductBoostersExperimentBucket,
	getProductCard,
} from 'Utils/stateUtils';

import type { TCurrency } from 'ReduxTypes/generics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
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
	isMultiVariantComboProduct?: boolean;
	collectionId?: number;
	socialProofBoostersVariant?: TProductBoostersExperimentBucket;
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
		disableRatingsLabel = false,
		isMultiVariantComboProduct = false,
		collectionId,
		socialProofBoostersVariant,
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

	const trackCardContentClicked = (section: string) => {
		let eventType;
		if (section === DATA_SECTION_MAP.details) {
			eventType = PRODUCT_CARD_EVENTS.MORE_DETAILS;
		} else if (section === DATA_SECTION_MAP['pricing-cta']) {
			eventType = PRODUCT_CARD_EVENTS.CHECK_AVAILABILITY;
		}
		if (eventType) {
			trackProductCardEvent(
				eventType,
				productCardInfo,
				productCardPosition,
				lang,
				hasBooster,
				boosterTimeframe,
				boosterVolume,
			);
		}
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

	const generateBookingFlowUrl = () => {
		const stage = getBasicStageFromFlowType(productCardInfo?.flowType);

		return getBookingFlowUrl({
			id: productId,
			lang: lang,
			stage,
			flowType: productCardInfo?.flowType,
		});
	};

	const handleClick: React.MouseEventHandler<HTMLDivElement> = event => {
		event.stopPropagation();
		event.preventDefault();

		const sectionElement = event.target.closest('[data-section]');
		const dataSectionValue = sectionElement?.getAttribute('data-section');

		if (sectionElement) {
			const section = DATA_SECTION_MAP[dataSectionValue];
			trackCardContentClicked(section);
		}

		let finalUrl;
		if (dataSectionValue === 'details') {
			finalUrl = `${clickUrl}?scrollTo=${strings.PP_HEADING_HIGHLIGHTS}`;
		} else if (isMultiVariantComboProduct) {
			finalUrl = `${clickUrl}?scrollTo=${strings.PP_HEADING_VARIANT_SECTION}`;
		} else {
			finalUrl = generateBookingFlowUrl();
		}

		window.open(finalUrl, '_blank');
	};

	useEffect(() => {
		if (!isTrackerInitialized) setIsTrackerInitialized(true);
	}, []);

	const labels = useMemo(() => getProductCardLabels(), [lang]);

	const {
		l1BoosterLabel,
		l2BoosterLabel,
		hasBooster,
		boosterTimeframe,
		boosterVolume,
	} =
		useMemo(
			() =>
				getProductBoosters(
					collectionId,
					productId,
					socialProofBoostersVariant,
					lang,
				),
			[collectionId, productId, socialProofBoostersVariant, lang],
		) ?? {};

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
			labels={labels}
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
			aiGuideBoosterText={
				checkIsDexTGID(productId)
					? strings.DEX_AUDIOGUIDE.AI_GUIDE_BOOSTER_TEXT
					: null
			}
			l1BoosterText={l1BoosterLabel}
			l2BoosterText={l2BoosterLabel}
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
	const isMultiVariantComboProduct =
		productCardInfo?.multiVariant && productCardInfo?.combo;
	const socialProofBoostersVariant =
		getProductBoostersExperimentBucket(state);

	return {
		productCardInfo,
		cityInfo,
		lang,
		currentCityCode,
		currenciesMap,
		isMultiVariantComboProduct,
		socialProofBoostersVariant,
	};
};

const FullWidthProductCard = withRouter(
	connect(mapStateToProps)(FullWidthProductCardComponent),
);

export default FullWidthProductCard;
