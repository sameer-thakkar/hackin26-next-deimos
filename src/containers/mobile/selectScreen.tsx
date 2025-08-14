import React, { Component } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner, Box, Icon } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import VariantCardList from 'Containers/common/variantCardList';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import RenderOneOf from 'Components/common/renderOneOf';
import { DateLevelLikelyToSellOutScarcityBooster } from 'Components/common/scarcityBoosters/DateLevelLikelyToSellOutScarcityBooster';
import SingleTimeSingleVariantCard from 'Components/common/SingleTimeSingleVariantCard';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { useLiveInventoryPopup } from 'Hooks/useLiveInventoryPopup';
import {
	returnScarcityBoostersConfig,
	shouldTriggerScarcityBoosterExperiment,
} from 'Hooks/useScarcityBoosters';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	checkNonFilterToursExist,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	getFilteredVariantList,
	getFilterVsTourIdMapping,
	getPropertyToursFiltered,
	isSingleDateProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getCartExperimentVariant } from 'Utils/crossSell/baseUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBookPageInstructions,
	getPropertyTypeLocalisation,
	getPropertyValueLocalisation,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getBreakup,
	getCalendarInventories,
	getCurrenciesMap,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getProductFeatureFlags,
	getSandboxID,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { isFreeGuidedTourGroup } from 'Utils/tourUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { getCustomerCount } from 'Utils/validationUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	removeAllRecommendationBookingStore,
	setBookingDate,
	setBookingFilterValue,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	HSID_DEFAULT_VALUE,
	INVENTORY_STATUS,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import type { ICurrency } from 'Constants/currency';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import SingleDateBlock from '../common/singleDate';

import { deleteCart } from './crossSell/recommendationsPage/hooks/useUpsertCart';
import { RnplBanner } from './reserveNowPayLater/rnplBanner';
import BottomBar from './bottomBar';
import SelectionSwipesheets from './SelectionSwipesheets';

const PromoBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PromoBanner' */
			'Components/common/promoBanner'
		),
);
const DateList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DateList' */
			'Containers/common/horizontalDateList'
		),
);
const FilterList = dynamic(() =>
	import(
		/* webpackChunkName: 'FilterList' */
		'Components/common/filterSelector/filterList'
	).then(module => module.FilterList),
);
const TimeList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TimeList' */
			'./timeList'
		),
);

const KnowMoreSwipesheet = dynamic(() =>
	import(
		/* webpackChunkName: 'KnowMoreSwipeheet' */
		'./reserveNowPayLater/knowMoreSwipeheet'
	).then(module => module.KnowMoreSwipeSheet),
);

const SelectScreenWrapper = styled.div`
	display: flex;
	row-gap: 2.5rem;
	flex-direction: column;
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) => (hasBookPageInstructions ? '1rem auto 0' : '2rem auto 0')};
	padding-bottom: 2rem;

	.page-loader {
		z-index: 10;
		position: fixed;
	}
`;

const Section = styled.div<{ addBottomMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	row-gap: 1rem;
	& > p {
		margin-left: 1rem;
	}

	// give more gap in mweb variant selection section
	&#variant_selection_section {
		row-gap: 1.5rem;
	}

	${({ addBottomMargin }) => addBottomMargin && '\tmargin-bottom: 3.875rem;'}
`;

const SingleTourTimeList = styled.div`
	margin: 0 1rem;
	.single-time-slot-mode {
		margin: 0;
	}

	& > div:first-child {
		padding-bottom: 0;
	}
`;

const FilterListWrapper = styled.div<{ $addBottomMargin?: boolean }>`
	margin: 0 1rem;
	${({ $addBottomMargin }) => $addBottomMargin && 'margin-bottom: 3.875rem;'}
`;

const DateChangeBannerAnimation = keyframes`
    from {
        max-height: 0;
    } to {
        max-height: 12.5rem;
    }
`;

const DateChangeBanner = styled.div<{ addMargin?: boolean }>`
	padding: 0.625rem 0.75rem;
	border-radius: 0.5rem;
	display: flex;
	gap: 0.625rem;
	align-items: start;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	margin: ${({ addMargin }) => addMargin && '0 1rem'};
	overflow: hidden;
	animation: ${DateChangeBannerAnimation} 300ms cubic-bezier(0.7, 0, 0.3, 1);
	svg {
		width: 1rem;
		height: 1rem;
		margin-top: 0.1875rem;
		path {
			stroke: ${COLORS.TEXT.JOY_MUSTARD_3};
		}
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		line-height: 1.375rem;
		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			line-height: 1.375rem;
		}
	}
`;

type SelectScreenProps = {
	booking?: any;
	children: React.ReactNode;
	clearBookingTime: (...args: any[]) => any;
	currenciesMap: ICurrency[];
	hsid?: string;
	id?: string;
	inventoryData?: any;
	isOpenDated?: boolean;
	isPriceFetchInProgress?: boolean;
	location?: any;
	onDeleteCart: (baseTgid: string) => void;
	onFetchCheckoutMetadata: (...args: any[]) => void;
	onMountDispatch?: (...args: any[]) => any;
	onTimeListClose: (...args: any[]) => any;
	params?: any;
	pricing?: any;
	product?: any;
	router: any;
	selectedDate?: string;
	selectedTime?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	setBookingDate: (...args: any[]) => any;
	setBookingSlot: (...args: any[]) => any;
	subStage: string;
	showFilters?: boolean | null;
	priorityFilterType?: string;
	setBookingTime: (...args: any[]) => any;
	setBookingTour: (...args: any[]) => any;
	setBookingVariant: (...args: any[]) => any;
	productFeatureFlags?: Record<string, boolean>;
	showCartPage?: boolean;
	showLiveInventoryPopup?: boolean;
	showCancellationPolicyForTourId?: string | number;
	currencyCode?: string;
};

type SelectScreenState = any;

class SelectScreen extends Component<SelectScreenProps, SelectScreenState> {
	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
		isNextAvailableDateClick: false,
		showPromoBanner: false,
		overlayed: false,
		showDateChangeBanner: false,
		isExperimentTracked: false,
		scarcityBoostersProperties: {},
		isKnowMoreModalVisible: false,
		showCancellationPolicyForTourId: undefined,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { pricing, product, router, domainConfig, priorityFilterType } =
			this.props;
		const { couponCode } = router.query;
		if (couponCode) this.setState({ showPromoBanner: true });
		const { listingPrice, id, livePricingSupported } = product;
		if (!listingPrice) return;

		const { selectedDate } = this.props;

		const {
			showDateLevelLikelyToSellOutBooster,
			toursWithTopLevelLikelyToSellOut,
			toursWithTopLevelXTicketsLeft,
		} = returnScarcityBoostersConfig({ pricing, selectedDate });

		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);
		const numberOfFilters =
			priorityFilterType &&
			getPropertyTypeToPropertyValueMap(product)?.[priorityFilterType]
				.length;

		let scarcityBoostersProperties: Record<string, any> = {};

		if (
			showDateLevelLikelyToSellOutBooster ||
			toursWithTopLevelLikelyToSellOut.length > 0
		) {
			scarcityBoostersProperties = {
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TOURS]:
					toursWithTopLevelLikelyToSellOut.join(', '),
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
					showDateLevelLikelyToSellOutBooster
						? 'Global Booster'
						: 'Variant Booster',
			};
		}
		if (Object.keys(toursWithTopLevelXTicketsLeft ?? {}).length > 0) {
			scarcityBoostersProperties = {
				...scarcityBoostersProperties,
				[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TOURS]: Object.keys(
					toursWithTopLevelXTicketsLeft ?? {},
				).join(', '),
				[ANALYTICS_PROPERTIES.TICKETS_LEFT]: Object.values(
					toursWithTopLevelXTicketsLeft ?? {},
				).join(', '),
				[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER]:
					toursWithTopLevelXTicketsLeft,
			};
		}

		this.setState({
			scarcityBoostersProperties,
		});

		const isFGT = isFreeGuidedTourGroup(String(id));

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
			isLivePricingEnabled,
			numberOfFilters,
			scarcityBoostersProperties,
			freeGuidedTourPresence: isFGT,
		});
	}

	componentDidUpdate(prevProps: SelectScreenProps) {
		const {
			booking,
			clearBookingTime,
			hsid,
			id,
			isOpenDated,
			isPriceFetchInProgress,
			onDeleteCart,
			params: { lang },
			onFetchCheckoutMetadata,
			pricing,
			product,
			productFeatureFlags,
			selectedDate,
			selectedTourId,
			subStage,
		} = this.props;

		const {
			selectedDate: prevSelectedDate,
			selectedTourId: prevSelectedTourId,
		} = prevProps;
		const { showDateChangeBanner } = this.state;

		const { crossSellEnabled, addOnEnabled } = productFeatureFlags ?? {};

		if (!pricing || isPriceFetchInProgress) return;

		if (!selectedTourId && !hasMultipleAvailableVariants(product)) {
			this.setDefaultTour();
		}

		if (prevSelectedDate !== selectedDate) {
			clearBookingTime(id);

			const isHsidValid = hsid && hsid !== HSID_DEFAULT_VALUE;
			const shouldDeleteUserCart =
				id &&
				prevSelectedDate &&
				isHsidValid &&
				getCartExperimentVariant(
					hsid,
					crossSellEnabled,
					addOnEnabled,
				) === VARIANTS.TREATMENT;

			if (shouldDeleteUserCart) {
				deleteCart(id, hsid);
				onDeleteCart(id);
			}
		}

		if (isOpenDated && prevSelectedTourId !== selectedTourId) {
			const checkoutMetadataRequestObject =
				getCheckoutMetadataRequestObject({
					booking,
					pricing,
				});
			onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		}
		if (!(this.state as any).isPageLoadTracked)
			this.setState(
				{
					isPageLoadTracked: true,
				},
				() => {
					trackPageLoaded({
						pageType: PAGE_TYPE.SELECT,
						'Flow Type': getAnalyticsFlowType(product),
					});
				},
			);
		if (
			showDateChangeBanner &&
			subStage !== BOOKING_FLOW_SUBSTAGE.VARIANT &&
			selectedDate !== prevSelectedDate
		) {
			setTimeout(() =>
				notify.show({
					text: `${strings.VP_DATE_CHANGED} ${
						selectedDate &&
						getHumanReadableDate(selectedDate, lang, 'MMMM Do')
					}`,
					type: 'warning',
					timeout: 3000,
				}),
			);
			this.setState({ showDateChangeBanner: false });
		}
	}

	onMoreDatesClick = () => {
		const { id, product } = this.props;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		this.setState({ showLoader: true });
		import(
			/* webpackChunkName: 'MobileBookingCalendar' */ './moreDatesPopup'
		).then(component => {
			this.setState({
				isCalendarOpen: true,
				calendarComp: component.default,
				showLoader: false,
			});

			setTimeout(() => {
				this.setState({ overlayed: true });
			}, 350);
		});
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false, overlayed: false });
	};

	onClickClosestAvailableDate = (val: any) => {
		this.setState({
			isNextAvailableDateClick: val,
			showDateChangeBanner: true,
		});
	};
	closePromoBanner = () => {
		this.setState({ showPromoBanner: false });
	};
	setDefaultTour = () => {
		const { id, pricing, setBookingTour, setBookingVariant } = this.props;
		const { availabilities, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (availabilities.length > 0) {
			const { tourId } = availabilities?.[0] ?? {};
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			setBookingVariant({ id, variantId, defaultSelection: true });
			setBookingTour({ id, tourId, defaultSelection: true });
		}
	};

	onOpenTicketSwipeSheet = () => {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			isOpenDated,
			router,
			params: { lang, couponCode },
		} = this.props;
		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;

		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage: BOOKING_FLOW_SUBSTAGE.VARIANT,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage: BOOKING_FLOW_SUBSTAGE.VARIANT,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		router.push(nextRoute, nextUrl, {
			shallow: true,
		});
	};

	getMoreDatesHTML = () => {
		const svg = <CalendarIconSvg />;

		return (
			<div className='more-dates-wrapper' onClick={this.onMoreDatesClick}>
				{svg}
				<a className='more-dates-text'>
					<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
				</a>
			</div>
		);
	};

	getTimeSectionHTML = () => {
		const {
			id,
			selectedTourId,
			pricing,
			selectedDate,
			subStage,
			product,
			booking: { filterValue },
			priorityFilterType,
			showFilters,
		} = this.props;
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const filterVsTourIdMapping = getFilterVsTourIdMapping({
			pricing,
			filterType: priorityFilterType ?? '',
		});
		if (
			showFilters &&
			isGuidedTourFlow(product) &&
			(!filterValue ||
				checkNonFilterToursExist({
					pricing,
					filterType: priorityFilterType ?? '',
				}) ||
				filterVsTourIdMapping[filterValue].length !== 1 ||
				!isSingleTime ||
				(subStage !== '' && !isSingleTime))
		)
			return null;
		return (
			<Conditional if={!!selectedTourId}>
				<SingleTourTimeList>
					<TimeList
						id={id}
						tourId={selectedTourId}
						hidePageLoader
						shouldAutoScroll={isSingleTime && subStage === ''}
					/>
				</SingleTourTimeList>
			</Conditional>
		);
	};

	getVariantTimeSectionTitle = () => {
		const {
			product,
			inventoryData: { inventoryMap },
		} = this.props;

		if (isUnavailableProduct(inventoryMap)) return null;

		if (!hasMultipleAvailableVariants(product))
			return strings.VP_TITLE_TIME;

		return strings.VP_TITLE_SELECT_PREFERENCE; // Multi Tour
	};

	getFilterSectionTitle = () => {
		const { product, priorityFilterType } = this.props;

		if (isFilterPropertiesFlow(product) && priorityFilterType) {
			const prioFilterDisplayName =
				getPropertyTypeLocalisation({
					product,
					propertyTypeLabel: priorityFilterType,
				}) ?? strings.CHOOSE_OPTION;
			return prioFilterDisplayName;
		}

		return strings.SELECT_PREFERRED_LANGUAGE; // Guided Tour
	};

	showBottomBar = (showTimeStep: any) => {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			subStage,
			params: { lang, couponCode },
			isOpenDated,
			pricing,
			booking,
			product,
			priorityFilterType,
			showFilters,
			showLiveInventoryPopup,
			showCartPage,
			currencyCode,
			productFeatureFlags,
		} = this.props;

		if (showLiveInventoryPopup) {
			return null;
		}

		const { inventoryMapByTourDate } = pricing;
		const { filterValue, instantCheckout, selectionMap, groupSize } =
			booking;
		const { addOnEnabled } = productFeatureFlags ?? {};

		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const paxNotSelected =
			getCustomerCount({ selectionMap, groupSize }) < 1;

		const isPaxStage = subStage === BOOKING_FLOW_SUBSTAGE.PAX;
		const isTimeStage = subStage === BOOKING_FLOW_SUBSTAGE.TIME;
		const isVariantStage = subStage === BOOKING_FLOW_SUBSTAGE.VARIANT;

		let error = '';
		if (!selectedVariantId && isVariantStage) {
			error = strings.SELECT_TICKET_TYPE;
		} else if (!selectedTime && isTimeStage) {
			error = strings.SELECT_PREFERRED_TIME;
		} else if (paxNotSelected && isPaxStage) {
			error = strings.CP_VALIDATION_TEXT.SINGULAR;
		}

		const filterVsTourIdMapping = getFilterVsTourIdMapping({
			pricing,
			filterType: priorityFilterType ?? '',
		});

		const selectedTour = pricing.tourMap[selectedTourId ?? '']?.[0];
		const selectedTourLanguage = booking?.filterValue;
		const isGuidedTour = showFilters && isGuidedTourFlow(product);
		const defaultName =
			selectedTourId && !selectedTourLanguage
				? selectedTour.variantName ?? selectedTour.name
				: getPropertyValueLocalisation({
						product,
						propertyValueLabel: filterValue ?? '',
				  });
		const isSelectGuidedTourTicketCta =
			isGuidedTour &&
			filterValue &&
			subStage === '' &&
			(checkNonFilterToursExist({
				pricing,
				filterType: priorityFilterType ?? '',
			}) ||
				filterVsTourIdMapping[filterValue].length !== 1);

		const isSelectTimeCta =
			isGuidedTour && subStage === '' && !isSingleTime;

		const hideBottomBar =
			(!selectedTourId && !isVariantStage) ||
			(!filterValue && isGuidedTour && subStage === '');

		const getNextStage = () => {
			if (isPaxStage) {
				if (showCartPage) {
					return BOOKING_FLOW_STAGE.RECOMMENDATIONS;
				}

				return BOOKING_FLOW_STAGE.CHECKOUT;
			}

			return BOOKING_FLOW_STAGE.SELECT;
		};

		const getNextSubStage = () => {
			if (isSelectGuidedTourTicketCta) {
				return BOOKING_FLOW_SUBSTAGE.VARIANT;
			}

			if (isSelectTimeCta) {
				return BOOKING_FLOW_SUBSTAGE.TIME;
			}

			if (isPaxStage) {
				return '';
			}

			if (isTimeStage) {
				return BOOKING_FLOW_SUBSTAGE.PAX;
			}

			return showTimeStep && !isOpenDated
				? BOOKING_FLOW_SUBSTAGE.TIME
				: BOOKING_FLOW_SUBSTAGE.PAX;
		};

		const deactivateNextButton =
			(!selectedTourId && isVariantStage) ||
			(paxNotSelected && isPaxStage);

		const nextRoute = getBookingFlowRoute({
			lang,
			stage: getNextStage(),
			subStage: getNextSubStage(),
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
			...(isPaxStage && {
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				...(showCartPage ? { id, currencyCode } : {}),
				...(showCartPage && addOnEnabled ? { isAddOnFlow: true } : {}),
			}),
		});

		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage: getNextStage(),
			subStage: getNextSubStage(),
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
			...(isPaxStage && {
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				currencyCode,
				...(showCartPage && addOnEnabled ? { isAddOnFlow: true } : {}),
			}),
		});

		const getDrawerType = () => {
			if (subStage === BOOKING_FLOW_SUBSTAGE.PAX)
				return MWEB_DRAWER_TYPES.PAX_DRAWER;
			if (subStage === BOOKING_FLOW_SUBSTAGE.TIME)
				return MWEB_DRAWER_TYPES.TIME_DRAWER;
			if (subStage === BOOKING_FLOW_SUBSTAGE.VARIANT)
				return MWEB_DRAWER_TYPES.VARIANTS_DRAWER;
			return MWEB_DRAWER_TYPES.MAIN_DRAWER;
		};

		const getCtaText = () => {
			if (isSelectGuidedTourTicketCta) {
				return strings.NEXT;
			}

			if (isSelectTimeCta) {
				return capitalizeOnlyFirstLetter(
					strings.SELECT_TIME.toLowerCase(),
				);
			}
		};

		return (
			<BottomBar
				id={id}
				show={!hideBottomBar}
				nextRoute={nextRoute}
				nextUrl={nextUrl}
				drawerType={getDrawerType()}
				error={error}
				isOpenDated={isOpenDated}
				tourId={selectedTourId}
				instantCheckout={instantCheckout}
				shallowRoute
				showDateOnly={
					isGuidedTour && subStage === BOOKING_FLOW_SUBSTAGE.VARIANT
				}
				deactivateNextButton={deactivateNextButton}
				defaultName={
					isGuidedTour && subStage === BOOKING_FLOW_SUBSTAGE.VARIANT
						? defaultName
						: null
				}
				ctaText={getCtaText()}
				showOnlyCta={isSelectGuidedTourTicketCta || isSelectTimeCta}
				isPaxStage={subStage === BOOKING_FLOW_SUBSTAGE.PAX}
				shouldRenderPaxInput={subStage === BOOKING_FLOW_SUBSTAGE.PAX}
				shouldRenderRnplBanner={subStage === BOOKING_FLOW_SUBSTAGE.PAX}
			/>
		);
	};

	getLangFilters = () => {
		const {
			id,
			isPriceFetchInProgress,
			subStage,
			pricing,
			selectedDate,
			inventoryData,
			booking: { filterValue },
			changeBookingFilterValue,
			product,
			priorityFilterType,
			selectedTourId,
		} = this.props as any;

		const langVariantList = getFilteredVariantList({
			pricing,
			selectedDate,
			inventoryData,
			filterAdditionalProperty: priorityFilterType ?? '',
		}) as any;

		const numberOfFilters =
			priorityFilterType &&
			getPropertyTypeToPropertyValueMap(product)?.[priorityFilterType]
				.length;

		if (!id) return null;
		const isGuidedTour = isGuidedTourFlow(product);
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		return (
			<FilterListWrapper
				$addBottomMargin={
					isGuidedTour && subStage === '' && !isSingleTime
				}
			>
				<FilterList
					id={id}
					onClosestAvailableClick={this.onClickClosestAvailableDate}
					clearBookingObjectOnLangChange={
						subStage === '' ||
						subStage === BOOKING_FLOW_SUBSTAGE.VARIANT
					}
					selectByDefault={
						(Boolean(filterValue) || numberOfFilters === 1) &&
						subStage !== BOOKING_FLOW_SUBSTAGE.VARIANT
					}
					showLoading={isPriceFetchInProgress}
					onTourClick={async (
						lang?: string | null,
						userTriggered?: boolean,
					) => {
						await changeBookingFilterValue({
							id,
							filterValue: lang,
						});

						if (!userTriggered) return;
						const variantList = getPropertyToursFiltered({
							variantsList: getFilteredVariantList({
								pricing,
								selectedDate,
								inventoryData,
							}),
							filterSelected: lang as any,
							filterType: priorityFilterType,
						});

						if (
							variantList?.length > 1 &&
							langVariantList?.length > 1 &&
							isGuidedTourFlow(product)
						) {
							this.onOpenTicketSwipeSheet();
						}
					}}
				/>
			</FilterListWrapper>
		);
	};

	getDateChangeBanner = ({ addMargin }: { addMargin?: boolean }) => {
		const {
			selectedDate,
			params: { lang },
		} = this.props;
		const { showDateChangeBanner } = this.state;
		if (!showDateChangeBanner) return null;
		return (
			<DateChangeBanner
				addMargin={addMargin}
				data-qa-marker='select-page-date-changed-banner'
			>
				<Icon svg={InfoCircle} width={20} height={20} />
				<p>
					{strings.VP_DATE_CHANGED} <br />
					<b>
						{selectedDate &&
							getHumanReadableDate(selectedDate, lang, 'MMMM DD')}
					</b>
				</p>
			</DateChangeBanner>
		);
	};

	isDateAvailable = (date?: string) => {
		if (!date) return false;
		const {
			inventoryData: { inventoryMap },
		} = this.props;

		const inventoryDetails = inventoryMap[date];
		return (
			inventoryDetails?.availableTourIds?.length > 0 &&
			inventoryDetails?.availability !== INVENTORY_STATUS.CLOSED
		);
	};

	onCloseTicketSwipesheet = () => {
		const { id, subStage } = this.props;
		if (subStage !== BOOKING_FLOW_SUBSTAGE.VARIANT) return;
		this.props.onTimeListClose?.(id);
		this.setState({
			showDateChangeBanner: false,
		});
		trackEvent({
			eventName: 'Select page drawer close',
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]:
				MWEB_DRAWER_TYPES.VARIANTS_DRAWER,
		});
	};

	openRnplKnowMoreSwipesheet = (opened: string, tourId?: string | number) => {
		trackEvent({
			eventName: 'Select Page Drawer Open',
			'Drawer Type': 'BNPL Know More',
			'Opened Via': opened,
		});

		this.setState({
			isKnowMoreModalVisible: true,
			showCancellationPolicyForTourId: tourId,
		});
	};

	render() {
		const {
			isCalendarOpen,
			showLoader,
			isNextAvailableDateClick,
			isKnowMoreModalVisible,
		} = this.state;

		const {
			id,
			pricing,
			product,
			isPriceFetchInProgress,
			inventoryData,
			subStage,
			isOpenDated,
			currenciesMap,
			params,
			setBookingVariant,
			setBookingTour,
			setBookingDate,
			setBookingTime,
			setBookingSlot,
			selectedVariantId,
			showFilters,
			priorityFilterType,
			booking,
			hsid,
		} = this.props;

		const { selectedDate, selectedTourId } = this.props;
		const { filterValue = null } = booking;

		if (!pricing && isPriceFetchInProgress) {
			return <BrandLoader isLoading />;
		}

		const { inventory, inventoryMapByTourDate } = pricing;
		const { inventoryMap } = inventoryData;
		const isSingleDate = isSingleDateProduct(inventoryMap);
		const hasSingleVariant = isSingleVariantProduct(product);
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const variantSelectionTitle = this.getVariantTimeSectionTitle();
		const filterSelectionTitle = this.getFilterSectionTitle();
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		const currencyCode = product?.listingPrice?.currencyCode;

		const usingScarcityBoosters =
			hsid &&
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		const { showDateLevelLikelyToSellOutBooster } =
			returnScarcityBoostersConfig({ pricing, selectedDate });

		const isScarcityBoosterWithSingleTimeSlotMode =
			usingScarcityBoosters && isSingleTime;

		const isGuidedTour = isGuidedTourFlow(product);
		let showTimeSelection =
			hasSingleVariant ||
			(isSingleTime && selectedDate && selectedTourId && !isOpenDated);
		if (showFilters && isGuidedTour && !filterValue)
			showTimeSelection = false;
		if (isScarcityBoosterWithSingleTimeSlotMode) showTimeSelection = true;

		const showVariantCardsSelectionSection =
			!showFilters ||
			(!isGuidedTourFlow(product) &&
				isFilterPropertiesFlow(product) &&
				filterValue);

		const isFGT = isFreeGuidedTourGroup(String(id));

		return (
			<SelectScreenWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				hasBookPageInstructions={hasBookPageInstructions}
				className='select-screen-page-wrapper m-b-50'
			>
				<Conditional if={this.state.showPromoBanner}>
					<PromoBanner
						bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
						onClickCloseBanner={this.closePromoBanner}
					/>
				</Conditional>

				{hasBookPageInstructions && (
					<Box
						className={css({
							paddingX: 'space.16',
						})}
					>
						<Banner
							variant='default'
							icon={true}
							content={
								<ReactMarkdownRenderer
									markdown={bookPageInstructions}
									addOnlyListStyles
									enableExternalLinksPopup
								/>
							}
							size='small'
							title={strings.IMPORTANT_INFORMATION}
						/>
					</Box>
				)}

				<Conditional if={!isOpenDated}>
					<Section>
						<div style={{ marginLeft: '1rem' }}>
							<TextBlock
								as='h2'
								style={{ marginBottom: '0.25rem' }}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_XS}
							>
								{isSingleDate
									? strings.VP_TITLE_DATE
									: strings.VP_TITLE_SELECT_DATE}
							</TextBlock>
							<TextBlock
								className='block'
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							>
								{strings.formatString(
									strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
									`${currencyCode} (${currenciesMap[currencyCode].localSymbol})`,
								)}
							</TextBlock>
						</div>

						{!isSingleDate ? (
							<DateList
								// @ts-expect-error TS(2769): No overload matches this call.
								id={id}
								onClickMoreDates={this.onMoreDatesClick}
								onClickClosestAvailableDate={
									this.onClickClosestAvailableDate
								}
								onClose={this.onCalendarClose}
								isNextAvailableDateClick={
									isNextAvailableDateClick
								}
								isCalendarOpen={isCalendarOpen}
								closeDateChangedBanner={() => {
									this.setState({
										showDateChangeBanner: false,
									});
								}}
							/>
						) : (
							<SingleDateBlock id={id} />
						)}
						<RnplBanner
							openKnowMoreModal={() =>
								this.openRnplKnowMoreSwipesheet(
									'RNPL Banner',
									selectedTourId,
								)
							}
						/>
						<Conditional
							if={
								showDateLevelLikelyToSellOutBooster &&
								usingScarcityBoosters
							}
						>
							<DateLevelLikelyToSellOutScarcityBooster />
						</Conditional>
					</Section>
				</Conditional>
				<Conditional if={showFilters}>
					<Section>
						<Conditional if={filterSelectionTitle}>
							<TextBlock
								as='h2'
								style={{ marginLeft: '1rem' }} // need to apply margin if block isn't a p
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_XS}
							>
								{filterSelectionTitle}
							</TextBlock>
						</Conditional>
						{this.getLangFilters()}
					</Section>
				</Conditional>
				<Conditional if={showVariantCardsSelectionSection}>
					<Section addBottomMargin id='variant_selection_section'>
						<Conditional if={variantSelectionTitle}>
							<TextBlock
								as='h2'
								style={{ marginLeft: '1rem' }} // need to apply margin if block isn't a p
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_XS}
							>
								{variantSelectionTitle}
							</TextBlock>
						</Conditional>
						<Conditional
							if={
								!hasSingleVariant &&
								this.isDateAvailable(selectedDate)
							}
						>
							<VariantCardList
								id={id}
								product={product}
								pricing={pricing}
								onClosestAvailableClick={
									this.onClickClosestAvailableDate
								}
								isOpenDated={isOpenDated}
								params={params}
								onVariantChange={setBookingVariant}
								onTourClick={setBookingTour}
								onSlotSelect={setBookingSlot}
								setClosestAvailableDate={setBookingDate}
								setBookingTime={setBookingTime}
								selectedDate={selectedDate}
								selectedVariantId={selectedVariantId}
								inventoryData={inventoryData}
								isPriceFetchInProgress={isPriceFetchInProgress}
								routeToNextStepOnVariantClick={
									showFilters && !isGuidedTourFlow(product)
								}
								showVariantCardForSingleVariant={showFilters}
								filterSelected={
									showFilters ? filterValue : undefined
								}
								filterValue={filterValue}
								filterType={priorityFilterType}
								shallowRouteToNextStepOnVariantClick
							/>
						</Conditional>
						<RenderOneOf
							positionalConditions={[
								isFGT && hasSingleVariant,
								Boolean(showTimeSelection),
							]}
							noDefault
						>
							<SingleTimeSingleVariantCard />
							{this.getTimeSectionHTML()}
						</RenderOneOf>
					</Section>
				</Conditional>
				<Conditional
					if={!showVariantCardsSelectionSection && showTimeSelection}
				>
					<Section addBottomMargin>
						{this.getTimeSectionHTML()}
					</Section>
				</Conditional>

				<SelectionSwipesheets
					onSwipesheetsClose={this.onCloseTicketSwipesheet}
				/>

				<LivePriceBanner />
				<KnowMoreSwipesheet
					isOpen={isKnowMoreModalVisible}
					onClose={() => {
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							'Drawer Type': 'BNPL Know More',
						});

						this.setState({
							isKnowMoreModalVisible: false,
							showCancellationPolicyForTourId: undefined,
						});
					}}
					tourId={this.state.showCancellationPolicyForTourId}
				/>

				<Conditional
					if={
						selectedTourId ||
						(filterValue &&
							showFilters &&
							isGuidedTourFlow(product))
					}
				>
					{this.showBottomBar(
						!((hasSingleVariant && !showFilters) || isSingleTime) ||
							subStage === BOOKING_FLOW_SUBSTAGE.VARIANT ||
							(!isScarcityBoosterWithSingleTimeSlotMode &&
								!showTimeSelection),
					)}
				</Conditional>
				{showLoader && !isCalendarOpen && inventory ? (
					<BrandLoader isLoading />
				) : null}
			</SelectScreenWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const breakup = getBreakup(state);
	const hsid = getSandboxID(state);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		getBooking(state, id);
	const inventoryData = getCalendarInventories(state, id);
	const currenciesMap = getCurrenciesMap(state);
	const productFeatureFlags = getProductFeatureFlags(state, String(id));
	const currencyCode = getCurrency(breakup)?.code;

	return {
		booking,
		currenciesMap,
		domainConfig: getDomainConfig(state),
		hsid,
		id,
		inventoryData,
		isPriceFetchInProgress,
		location: getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		params: ownProps.router.query,
		pricing,
		product,
		productFeatureFlags,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		currencyCode,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onTimeListClose(id: any) {
		// dispatch(
		// 	setBookingTourId({ id, tourId: null, defaultSelection: true }),
		// );
		// dispatch(
		// 	setBookingVariantId({
		// 		id,
		// 		variantId: null,
		// 		defaultSelection: true,
		// 	}),
		// );
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
	setBookingVariant({ id, variantId, defaultSelection }: any) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: variantId ? Number(variantId) : null,
				defaultSelection,
			}),
		);
	},
	setBookingTour({ id, tourId, defaultSelection }: any) {
		dispatch(
			setBookingTourId({
				id,
				tourId: tourId ? parseInt(tourId, 10) : null,
				defaultSelection,
			}),
		);
	},
	changeBookingFilterValue({ id, filterValue }: any) {
		dispatch(setBookingFilterValue({ id, filterValue }));
	},
	setBookingDate({ id, date }: any) {
		dispatch(setBookingDate({ id, date }, false));
	},
	setBookingTime({ id, time }: any) {
		dispatch(setBookingTime({ id, time }, false));
	},
	setBookingSlot({ id, pricing, time, tourId }: any) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	clearBookingTime(id: any) {
		dispatch(setBookingTime({ id, time: null }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
	onDeleteCart(baseTgid: string) {
		dispatch(removeAllRecommendationBookingStore(baseTgid));
	},
});

const SelectPageWithLiveInventory = (props: SelectScreenProps) => {
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] =
		useLiveInventoryPopup();

	const onLiveInventoryModalClose = () => toggleLiveInventoryPopup(false);

	return (
		<>
			<SelectScreen
				{...props}
				showLiveInventoryPopup={showLiveInventoryPopup}
			/>
			<Conditional if={showLiveInventoryPopup}>
				<LiveInventoryModal
					isMobile
					onClick={onLiveInventoryModalClose}
					onClose={onLiveInventoryModalClose}
				/>
			</Conditional>
		</>
	);
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectPageWithLiveInventory),
);

export default SelectPage;
