import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { connect } from 'react-redux';
import { useRouter, withRouter } from 'next/router';

import type { TLanguageCode } from '@headout/aqua';
import { Button } from '@headout/eevee';
import { HorizontalProductCardMweb } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardMweb';
import { css } from '@headout/pixie/css';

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
	getProductFlowExperimentBucket,
} from 'Utils/stateUtils';

import type { TCurrency } from 'ReduxTypes/generics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	BOOLEAN_VALUES,
} from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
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
	enableProductFlowExperiment?: boolean;
	isMultiVariantComboProduct?: boolean;
	collectionId: number;
	socialProofBoostersVariant?: TProductBoostersExperimentBucket;
}

const DATA_SECTION_MAP = {
	details: 'More Details',
	media: 'Media Swiper',
	pricing: 'Pricing Unit',
};

const mainContentOverrideStyles = css.raw({
	_mobile: {
		gap: 'space.8',
	},
});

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
		disableRatingsLabel = false,
		enableProductFlowExperiment = false,
		isMultiVariantComboProduct = false,
		collectionId,
		socialProofBoostersVariant,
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
			...(hasBooster !== undefined && {
				[ANALYTICS_PROPERTIES.HAS_BOOSTER]: hasBooster
					? BOOLEAN_VALUES.TRUE
					: BOOLEAN_VALUES.FALSE,
			}),
			...(boosterTimeframe && {
				[ANALYTICS_PROPERTIES.BOOSTER_TIMEFRAME]: boosterTimeframe,
			}),
			...(boosterVolume && {
				[ANALYTICS_PROPERTIES.BOOSTER_VOLUME]: boosterVolume,
			}),
		};

		if (section) {
			eventsData['Card Area Clicked'] = section;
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
			router.push(clickUrl);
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
			...(hasBooster !== undefined && {
				[ANALYTICS_PROPERTIES.HAS_BOOSTER]: hasBooster
					? BOOLEAN_VALUES.TRUE
					: BOOLEAN_VALUES.FALSE,
			}),
			...(boosterTimeframe && {
				[ANALYTICS_PROPERTIES.BOOSTER_TIMEFRAME]: boosterTimeframe,
			}),
			...(boosterVolume && {
				[ANALYTICS_PROPERTIES.BOOSTER_VOLUME]: boosterVolume,
			}),
		});
		onInfoClick?.(productId);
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

	const getMoreDetailsCTA = () => {
		const onClick: React.MouseEventHandler<HTMLButtonElement> = event => {
			event.stopPropagation();
			event.preventDefault();

			trackProductCardEvent(
				PRODUCT_CARD_EVENTS.MORE_DETAILS,
				productCardInfo,
				productCardPosition,
				lang,
				hasBooster,
				boosterTimeframe,
				boosterVolume,
			);

			router.push({
				pathname: clickUrl,
				query: { scrollTo: strings.PP_HEADING_HIGHLIGHTS },
			});
		};
		return (
			<Button
				as='button'
				variant='tertiary'
				size='medium'
				onClick={onClick}
				primaryText={
					strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS
				}
			/>
		);
	};

	const getCheckAvailabilityCTA = () => {
		const onClick: React.MouseEventHandler<HTMLButtonElement> = event => {
			event.stopPropagation();
			event.preventDefault();

			trackProductCardEvent(
				PRODUCT_CARD_EVENTS.CHECK_AVAILABILITY,
				productCardInfo,
				productCardPosition,
				lang,
				hasBooster,
				boosterTimeframe,
				boosterVolume,
			);

			if (isMultiVariantComboProduct) {
				router.push({
					pathname: clickUrl,
					query: { scrollTo: strings.PP_HEADING_VARIANT_SECTION },
				});
			} else {
				const bookingFlowUrl = generateBookingFlowUrl();
				window.location.href = bookingFlowUrl;
			}
		};
		return (
			<Button
				as='button'
				primaryText={strings.CBB_CHECK_AVAIL}
				onClick={onClick}
			/>
		);
	};

	useEffect(() => {
		if (!isTrackerInitialized) setIsTrackerInitialized(true);
	}, []);

	const labels = useMemo(() => getProductCardLabels(), []);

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

	// if (!cityInfo) return null;

	return (
		<HorizontalProductCardMweb
			isDesktop={isDesktop}
			lang={lang as TLanguageCode}
			tour={productCardInfo}
			productUrl={clickUrl}
			currenciesMap={currenciesMap}
			isPinnedCard={userPickPinnedCard}
			labels={labels}
			productCardPosition={productCardPosition}
			onSwiperChange={trackMediaSwiper}
			showMetaLabel={showMetaLabel}
			overrideDescriptors={overrideDescriptors}
			onMoreInfoClick={onInfoClick ? handleMoreInfo : undefined}
			disableRatingsLabel={disableRatingsLabel}
			{...(enableProductFlowExperiment
				? {
						ctas: [getCheckAvailabilityCTA(), getMoreDetailsCTA()],
						isCardClickable: false,
						overrideStyles: {
							mainContent: mainContentOverrideStyles,
						},
				  }
				: {
						onCardClick: handleClick,
				  })}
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
		productCardInfo.combo && productCardInfo.multiVariant;
	const enableProductFlowExperiment =
		getProductFlowExperimentBucket(state) === VARIANTS.SHOW_PRODUCT_FLOW;
	const socialProofBoostersVariant =
		getProductBoostersExperimentBucket(state);

	return {
		productCardInfo,
		cityInfo,
		lang,
		currentCityCode,
		currenciesMap,
		enableProductFlowExperiment,
		isMultiVariantComboProduct,
		socialProofBoostersVariant,
	};
};

const CollectionProductCard = withRouter(
	connect(mapStateToProps)(CollectionProductCardComponent),
);

export default CollectionProductCard;
