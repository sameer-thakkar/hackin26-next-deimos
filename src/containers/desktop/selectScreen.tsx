import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner, Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { PaxSelectionSection } from 'Containers/common/paxSelectionSection';
import VariantCardList from 'Containers/common/variantCardList';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import DateListWrapper from 'Components/common/dateListWrapper';
import { FilterSelectorWrapper } from 'Components/common/filterSelector/selectorWrapper';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import LivePriceBanner from 'Components/common/livePriceBanner';
import { notify } from 'Components/common/notify';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import RenderOneOf from 'Components/common/renderOneOf';
import { DateLevelLikelyToSellOutScarcityBooster } from 'Components/common/scarcityBoosters/DateLevelLikelyToSellOutScarcityBooster';
import SingleTimeSingleVariantCard from 'Components/common/SingleTimeSingleVariantCard';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { PointFinger } from 'Assets/svg/selectScreen';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	bookingFlowPush,
	checkNonFilterToursExist,
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
	getDefaultPaxTypeMap,
	getFilterVsTourIdMapping,
	getFirstSlotForSelectedTour,
	getValidatedTourTime,
	hasSingleTimeSlot,
	isSingleDateProduct,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	isLttShow,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import dayjs from 'Utils/dayjsUtil';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';
import {
	getBookPageInstructions,
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
	isGuidedTourFlow,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getBreakup,
	getCalendarInventories,
	getCurrenciesMap,
	getCurrentLanguageCode,
	getDomainConfig,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedTourId,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';
import { getLocationObjectFromRouter, removePageQuery } from 'Utils/urlUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	EXCLUDED_SUBCAT_IDS_DWEB_SELECT_PAX_EXP,
	FLEXIBLE_START_TIME,
	FREE_GUIDED_TOUR_GROUP_EXPERIMENT,
	HSID_DEFAULT_VALUE,
	INVENTORY_STATUS,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import type { ICurrency } from 'Constants/currency';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TimeListWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TimeList' */
			'Containers/desktop/TimeList/timeList'
		),
);
const PromoBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PromoBanner' */
			'Components/common/promoBanner'
		),
);

const RnplBanner = dynamic(() =>
	import(
		/* webpackChunkName: 'RnplBanner' */
		'Components/common/reserveNowPayLater/rnplBanner'
	).then(module => module.RnplBanner),
);

const KnowMoreModal = dynamic(() =>
	import(
		/* webpackChunkName: 'KnowMoreModal' */
		'Components/desktop/reserveNowPayLater/knowMoreModal'
	).then(module => module.KnowMoreModal),
);

const shine = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400 0;
  }
`;

export const Shimmer = styled.div`
	animation: ${shine} 2s infinite linear forwards;
	background: linear-gradient(to right, #f0f0f0 8%, #f9f7f7 38%, #f0f0f0 54%);
	background-size: 400px 100%;
	position: relative;
	width: 100%;
	height: 76px;
	border-radius: 8px;
	max-width: 49.5rem;
`;

const Section = styled.div`
	display: grid;
	grid-row-gap: 2rem;
	max-width: 49.5rem;
	column-gap: 0.5rem;

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

const SelectScreenWrapper = styled.div<{
	hasBookPageInstructions?: boolean;
	showPromoBanner?: boolean;
}>`
	display: grid;
	grid-row-gap: 3.5rem;
	max-width: 75rem;
	margin: ${({ hasBookPageInstructions, showPromoBanner }) =>
		hasBookPageInstructions || showPromoBanner
			? '0 auto 2rem'
			: '2rem auto'};

	.instructions-banner {
		margin-bottom: 0.5rem;
	}

	.page-loader.overlay {
		left: 0;
		top: 0;
	}
`;

const TitlePillWrapper = styled.div<{ addTopMargin?: boolean }>`
	display: grid;
	align-items: center;
	grid-template-columns: auto auto;
	justify-content: left;
	column-gap: 0.75rem;
	margin-top: ${({ addTopMargin }) => addTopMargin && '1.75rem'};
`;

const Pill = styled.div`
	border-radius: 2.25rem;
	display: grid;
	align-items: center;
	width: max-content;
	padding: 0.375rem 0.625rem 0.375rem 0.5rem;
	grid-template-columns: 0.75rem auto;
	justify-content: left;
	column-gap: 0.25rem;
	background: ${colors.JOY_MUSTARD_LIGHT};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

	&.nudge {
		animation: nudge alternate 50ms 3.5;
	}

	svg {
		height: 0.75rem;
		width: 0.75rem;
	}

	@keyframes nudge {
		from {
			transform: translateX(-5%);
		}

		to {
			transform: translateX(5%);
		}
	}
`;

type SelectScreenProps = {
	id?: string;
	product?: any;
	pricing?: any;
	inventoryData?: any;
	booking?: any;
	setTime: (...args: any[]) => any;
	router: any;
	setBookingVariant: any;
	setBookingTour: any;
	languageCode: any;
	setSlot: any;
	changeTimeSelection: any;
	isPriceFetchInProgress: any;
	host: any;
	domainConfig: any;
	changeBookingDate: any;
	isOpenDated: any;
	onFetchCheckoutMetadata: any;
	currenciesMap: ICurrency[];
	params: any;
	showFilters?: boolean | null;
	priorityFilterType?: string;
};

const SelectScreen = ({
	id,
	product,
	pricing,
	inventoryData,
	booking,
	setTime,
	router,
	setBookingVariant,
	setBookingTour,
	languageCode,
	setSlot,
	changeTimeSelection,
	isPriceFetchInProgress,
	host,
	changeBookingDate,
	isOpenDated,
	onFetchCheckoutMetadata,
	currenciesMap,
	params,
	showFilters,
	priorityFilterType: filterType,
}: SelectScreenProps) => {
	const dispatch = useDispatch();
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		fetchingBreakup,
		filterValue = null,
	} = booking;
	const { couponCode } = router.query;
	const [showPromoBanner, setShowPromoBanner] = useState(!!couponCode);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const [isFirstRender, setIsFirstRender] = useState(true);
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] = useState(false);
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);
	const [pageLoadTracked, setPageLoaded] = useState(false);
	const [dateUpdated, setDateUpdated] = useState(false);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = useState(false);
	const [usingScarcityBoosters, setUsingScarcityBoosters] = useState(false);
	const pillRef = useRef<HTMLDivElement>(null);
	const datePickerRef = useRef<HTMLDivElement>(null);
	const isLtt = isLttShow(host);

	const [isBreakupFetching, toggleBreakupFetching] = useState(false);
	const [isKnowMoreModalVisible, setIsKnowMoreModalVisible] = useState(false);
	const showCancellationPolicyForTourId = useRef<number | undefined>(
		undefined,
	);

	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: Number(router.query.id),
	});

	const {
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
	} = useScarcityBoosters();

	const { hsid, breakup } = useSelector(state => ({
		hsid: getSandboxID(state),
		breakup: getBreakup(state),
	}));

	const currencyCode = product.listingPrice?.currencyCode;

	const hasSingleVariant = isSingleVariantProduct(product);
	const freeGuidedTourPresence = Object.keys(
		FREE_GUIDED_TOUR_GROUP_EXPERIMENT,
	).includes(String(id));

	const showPaxOnSelectScreen = useMemo(() => {
		if (
			EXCLUDED_SUBCAT_IDS_DWEB_SELECT_PAX_EXP.includes(
				product.primarySubCategory?.id,
			) ||
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			showFilters
		)
			return false;
		return false;
		// getABTestingVariantBySandboxId(
		// 	EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
		// 	hsid,
		// 	true,
		// ) === VARIANTS.TREATMENT
	}, [hsid, showFilters]);

	const [isPaxOnSelectAvailable, toggleShowPaxSelect] = useState(
		Boolean(breakup),
	);

	const {
		isReserveNowPayLaterFlowEnabled,
		getCanellationText,
		pricePayableToday,
	} = useRnpl(true);

	useLayoutEffect(() => {
		document
			.querySelector('.content-main')
			?.classList.add('remove-min-height');

		return () => {
			document
				.querySelector('.content-main')
				?.classList.remove('remove-min-height');
		};
	}, [product]);

	useEffect(() => {
		if (isOpenDated || showPaxOnSelectScreen) {
			const checkoutMetadataRequestObject =
				getCheckoutMetadataRequestObject({
					booking,
					pricing,
				});
			onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		}
	}, [isOpenDated, selectedVariantId, selectedTime, showPaxOnSelectScreen]);

	useEffect(() => {
		if (!isBreakupFetching || fetchingBreakup || !breakup) return;
		setTimeout(() => {
			toggleBreakupFetching(false);
			toggleShowPaxSelect(true);
		}, 500);
	}, [isBreakupFetching, fetchingBreakup, breakup]);

	useEffect(() => {
		if (breakup) return;
		toggleShowPaxSelect(false);
	}, [selectedDate, selectedTime, selectedTourId, selectedVariantId]);

	const setDefaultTour = () => {
		const { availabilities, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (availabilities.length > 0) {
			const { tourId } = availabilities?.[0] ?? {};
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = Number(tour?.variantId);
			setBookingVariant({ id, variantId, defaultSelection: true });
			setBookingTour({
				id,
				tourId: Number(tourId),
				defaultSelection: true,
			});
		}
	};

	const setDefaultTime = (id: any, pricing: any, defaultInventory: any) => {
		const { startTime } = defaultInventory;
		const cachedTime = validateTimeSelection(
			pricing,
			readDateSelection(id),
			readTimeSelection(id),
		);
		setTime({ id, time: cachedTime || startTime, defaultSelection: true });
	};

	useEffect(() => {
		toggleHighlightTimeSelection(false);
	}, [selectedTime]);

	const scarcityBoostersProperties = useMemo(() => {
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

		return scarcityBoostersProperties;
	}, [
		toursWithTopLevelXTicketsLeft,
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
	]);

	useEffect(() => {
		const { listingPrice, livePricingSupported } = product;
		const { selectedTourId } = booking;

		// reset scroll to 0 on popState from Checkout Page.
		setTimeout(() => {
			reactScroll.scrollToTop();
		}, 0);
		if (!listingPrice) return;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const { tours } = pricing;
		const toursCount = tours?.length;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		if (
			!selectedTourId &&
			!hasMultipleAvailableVariants(product) &&
			booking
		) {
			setDefaultTour();
		}
		const numberOfFilters =
			filterType &&
			getPropertyTypeToPropertyValueMap(product)?.[filterType]?.length;

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			isLivePricingEnabled,
			numberOfFilters,
			scarcityBoostersProperties,
			freeGuidedTourPresence,
		});
	}, []);

	useEffect(() => {
		if (!hsid) return;
		const variant =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
				scarcityBoostersProperties,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		setUsingScarcityBoosters(variant);
	}, [hsid, selectedDate, pricing]);

	useDidUpdateEffect(() => {
		// Reset time selection on date change.
		const { inventoryMap } = inventoryData;
		if (
			isSingleDateProduct(inventoryMap) ||
			!hasMultipleAvailableVariants(product) ||
			hasSingleTimeSlot(inventoryMap, selectedDate, selectedTourId) ||
			showFilters
		)
			return;
		changeTimeSelection({ id, time: null });
	}, [changeTimeSelection, id, selectedDate]);

	useDidUpdateEffect(() => {
		// Clear time selection every time the selected date, tour or variant changes and more than one time slots available
		if (isOpenDated) return;
		const { inventoryMapByTourDate } = pricing;
		if (
			selectedTourId &&
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]?.length >
				1 &&
			!isFirstRender
		) {
			changeTimeSelection({ id, time: null });
		}

		// TimeSlot dropdown is only rendered when date and variant have been selected
		if (selectedDate && selectedVariantId) {
			setIsFirstRender(false);
		}
		setIsTimeDropdownOpen(true);
	}, [selectedDate, selectedTourId, selectedVariantId]);

	useDidUpdateEffect(() => {
		if (selectedTime) {
			setIsTimeDropdownOpen(false);
			//toggleAutoScrollTimeEl(true);
		}
	}, [selectedTime]);

	useEffect(() => {
		// select time on mount in case of singleDatedproduct or
		// if it doesn't has multiple variants
		const defaultInventory = getAvailableInventory(
			{ date: selectedDate },
			pricing,
		);
		if (
			!selectedTime &&
			defaultInventory &&
			isSingleDateProduct(inventoryMap)
		) {
			setDefaultTime(id, pricing, defaultInventory);
		}
	}, []);

	useEffect(() => {
		setDateUpdated(true);
		if (typeof window !== 'undefined' && pillRef?.current) {
			const pillEl = pillRef.current;
			if (pillEl) {
				const dataset = (pillEl as any).dataset;
				if (dataset.animationTimeout)
					clearTimeout(dataset.animationTimeout);
				(pillEl as any).classList.add('nudge');
				const timeout = setTimeout(() => {
					(pillEl as any).classList.remove('nudge');
				}, 1500);
				dataset.animationTimeout = timeout;
			}
		}
		if (pricing) {
			const { tours, inventoryMapByTourDate } = pricing;
			const hasSingleVariant = tours.length === 1;
			const firstTour = getFirstAvailableTour({
				pricing,
				selectedDate,
			});
			const defaultInventory = getAvailableInventory(
				{ date: selectedDate },
				pricing,
			);
			const hasSingleVariantSingleTimeSlot = hasSingleVariant
				? inventoryMapByTourDate?.[firstTour?.id]?.[selectedDate]
						?.length === 1
				: false;
			// Auto select time if single time slot + current selected time is not valid.
			if (
				hasSingleVariantSingleTimeSlot &&
				defaultInventory?.startTime !== selectedTime
			) {
				if (defaultInventory) {
					setDefaultTime(id, pricing, defaultInventory);
				}
			}
		}
	}, [selectedDate, pricing]);

	useEffect(() => {
		if (selectedVariantId) return;
		toggleAutoScrollTimeEl(false);
	}, [selectedDate]);

	useEffect(() => {
		if (!pricing || !product || isPriceFetchInProgress) return;
		setPageLoaded(true);
		if (!pageLoadTracked)
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(product),
			});
	}, [pageLoadTracked, pricing, product]);

	const getFilters = useCallback(() => {
		if (!showFilters || !id) return null;
		return (
			<FilterSelectorWrapper
				id={id}
				onClosestAvailableClick={onClosestAvailableClick}
				showLoading={isPriceFetchInProgress}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				datePickerRef={datePickerRef}
			/>
		);
	}, [id, filterValue, showFilters, isPriceFetchInProgress]);

	const isDateAvailable = (date: string) => {
		const inventoryDetails = inventoryMap[date];
		return (
			inventoryDetails?.availableTourIds?.length > 0 &&
			inventoryDetails?.availability !== INVENTORY_STATUS.CLOSED
		);
	};

	const openKnowMoreModal = (opened: string, tourId?: number) => {
		trackEvent({
			eventName: 'Select Page Drawer Open',
			'Drawer Type': 'BNPL Know More',
			'Opened Via': opened,
		});

		if (tourId) {
			showCancellationPolicyForTourId.current = tourId;
		}
		setIsKnowMoreModalVisible(true);
	};

	const getHorizontalVariantCards = useCallback(() => {
		if (showFilters && !filterType) return null;
		const filterVsTourIdMapping = filterType
			? getFilterVsTourIdMapping({
					pricing,
					filterType,
			  })
			: {};

		if (
			showFilters &&
			filterType &&
			isGuidedTourFlow(product) &&
			!checkNonFilterToursExist({
				pricing,
				filterType,
			}) &&
			filterValue &&
			filterVsTourIdMapping[filterValue].length === 1
		) {
			return null;
		}

		if (showFilters && filterType && !filterValue) return null;

		return (
			<>
				<TitlePillWrapper addTopMargin={Boolean(showFilters)}>
					<TextBlock
						as='h2'
						color={colors.GREY_DS.G2}
						className='block'
						typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
					>
						{strings.VP_TITLE_SELECT_PREFERENCE}
					</TextBlock>

					<Conditional if={dateUpdated}>
						<Pill ref={pillRef} className='pointing-finger'>
							<PointFinger />
							<TextBlock
								as='span'
								color={colors.GREY_DS.G2}
								className='block'
								typeSetLabel={
									TYPE_LABELS.UI_LABEL_REGULAR_HEAVY
								}
							>
								{strings.HERE}
							</TextBlock>
						</Pill>
					</Conditional>
				</TitlePillWrapper>
				<Conditional if={selectedDate && isDateAvailable(selectedDate)}>
					<VariantCardList
						id={id}
						product={product}
						pricing={pricing}
						onClosestAvailableClick={onClosestAvailableClick}
						toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
						isOpenDated={isOpenDated}
						params={params}
						onVariantChange={setBookingVariant}
						onTourClick={setBookingTour}
						onSlotSelect={(args: any) =>
							dispatch(setBookingSlot(args))
						}
						setClosestAvailableDate={changeBookingDate}
						setBookingTime={changeTimeSelection}
						selectedDate={selectedDate}
						selectedVariantId={selectedVariantId}
						inventoryData={inventoryData}
						showVariantCardForSingleVariant={showFilters}
						filterSelected={showFilters ? filterValue : undefined}
						isPriceFetchInProgress={isPriceFetchInProgress}
						filterValue={filterValue}
						filterType={filterType}
					/>
				</Conditional>
			</>
		);
	}, [
		changeBookingDate,
		dateUpdated,
		id,
		inventoryData,
		isOpenDated,
		params,
		pricing,
		product,
		selectedDate,
		filterValue,
		selectedVariantId,
		setBookingTour,
		setBookingVariant,
		isPriceFetchInProgress,
		changeTimeSelection,
		product,
	]);

	useEffect(() => {
		if (
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			showPaxOnSelectScreen &&
			!breakup
		) {
			setSlot({
				id,
				tourId: selectedTourId,
				time: selectedTime,
				pricing,
			});
		}
	}, [
		selectedTime,
		selectedDate,
		selectedTourId,
		showPaxOnSelectScreen,
		isPriceFetchInProgress,
	]);

	if (!pricing || !product) {
		return <BrandLoader isLoading />;
	}

	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};

	const onLiveInventoryModalClose = () => {
		window?.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
		toggleLiveInventoryPopup(false);
	};

	const { inventoryMap } = inventoryData ?? {};
	const isSingleTime = hasSingleTimeSlot(
		inventoryMap,
		selectedDate,
		selectedTourId,
	);
	const isSingleDate = isSingleDateProduct(inventoryMap);

	const firstTour = getFirstAvailableTour({ pricing, selectedDate });
	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			variantList?.length === 1 && variantList[0].isAvailable;
	}

	const showTimeListWrapper =
		(isSingleDate ||
			hasSingleVariant ||
			(showFilters &&
				filterValue &&
				filterType &&
				isGuidedTourFlow(product) &&
				getFilterVsTourIdMapping({
					pricing,
					filterType,
				})[filterValue].length === 1 &&
				!!selectedVariantId) ||
			!!selectedVariantId) &&
		!(isSingleTime && isSingleDate) &&
		!isOpenDated;

	const onCheckoutClick = async (
		id: string,
		tourId: string,
		variantId: string,
		selectedTime: string,
		selectedDate: string,
		pricing: any,
	) => {
		const { liveInventoryCheck } = product;
		const { query, pathname, asPath } = router;

		if (
			!selectedTime ||
			!validateTimeSelection(pricing, selectedDate, selectedTime)
		) {
			toggleHighlightTimeSelection(true);
			return;
		}

		if (liveInventoryCheck) {
			// Since PAX selection is on checkout so hardcoding primary PAX type with 2
			const priceProfile = getPriceProfile(pricing, booking);
			const paxToCountMap = getDefaultPaxTypeMap(priceProfile);
			const inventoryLocalTime = getValidatedTourTime({
				pricing,
				tourId,
				selectedDate,
				selectedTime,
			});

			const shouldUpdateInventory =
				await requestLiveInventoryCheckByProduct([
					{
						tourId,
						inventoryLocalDate: selectedDate,
						inventoryLocalTime,
						bookingFlowType: 'VARIANT',
						paxToCountMap,
					},
				]);

			if (shouldUpdateInventory) {
				const hasSingleVariant = isSingleVariantProduct(product);
				toggleLiveInventoryPopup(true);
				trackLiveInventoryEvent({ tourId, variantId });

				if (!hasSingleVariant) {
					dispatch(
						setBookingTourId({
							id: query.id,
							tourId: null,
							defaultSelection: null,
						}),
					);
					removePageQuery(QUERY_PARAM.TOUR_ID);

					dispatch(
						setBookingVariantId({
							id: query.id,
							variantId: null,
							defaultSelection: null,
						}),
					);
					removePageQuery(QUERY_PARAM.VARIANT_ID);
				}

				changeTimeSelection({
					id: query.id,
					time: null,
					defaultSelection: null,
				});
				removePageQuery(QUERY_PARAM.TIME);

				return fetchNonCachedInventory({ selectedDate });
			}
		}

		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage =
			currentStage === BOOKING_FLOW_STAGE.SEATMAP_SELECT
				? BOOKING_FLOW_STAGE.SEATMAP_VARIANT
				: BOOKING_FLOW_STAGE.CHECKOUT;

		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.

			const { startTime } = getFirstSlotForSelectedTour({
				pricing,
				selectedDate,
				tourId,
			});

			setSlot({
				id,
				time: startTime,
				pricing,
				tourId: parseInt(tourId),
				retainSelectionMap: showPaxOnSelectScreen,
			});
			setBookingTour(
				{ id, tourId: parseInt(tourId), defaultSelection: true },
				false,
			);
		} else {
			setSlot({
				id,
				time: selectedTime,
				pricing,
				tourId: parseInt(tourId),
				retainSelectionMap: showPaxOnSelectScreen,
			});
			setBookingTour(
				{ id, tourId: parseInt(tourId), defaultSelection: true },
				false,
			);
		}
		setBookingVariant({
			id,
			variantId: parseInt(variantId),
			defaultSelection: true,
		});

		bookingFlowPush({
			id,
			lang: languageCode,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
			couponCode,
		});
	};

	const onClosestAvailableClick = (props?: {
		dateSelected?: string;
		prevDate?: string;
	}) => {
		const { dateSelected } = props ?? {};
		notify.show({
			text: `${strings.VP_DATE_CHANGED} ${dayjs(
				dateSelected ?? selectedDate,
			).format('MMMM DD')}`,
			type: 'warning',
		});
		toggleAutoScrollTimeEl(true);
	};

	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	const handleNextClick = () => {
		const tourId = hasSingleVariant ? firstTour?.id : selectedTourId;
		const variantId = hasSingleVariant
			? firstTour?.variantId
			: selectedVariantId;

		if (
			showPaxOnSelectScreen &&
			!isPaxOnSelectAvailable &&
			selectedTime &&
			id
		) {
			toggleBreakupFetching(true);
			dispatch(fetchBreakup({ id: parseInt(id), booking, pricing }));
			return;
		}

		onCheckoutClick(
			id ?? '',
			tourId,
			variantId,
			selectedTime,
			selectedDate,
			pricing,
		);
	};

	const shouldShowDateLevelBooster =
		showDateLevelLikelyToSellOutBooster && usingScarcityBoosters;

	return (
		<div className='desktop-select-screen-page-container'>
			<BookingFlowHeader />
			<SelectScreenWrapper
				hasBookPageInstructions={hasBookPageInstructions}
				showPromoBanner={showPromoBanner}
			>
				<Conditional if={showPromoBanner}>
					<PromoBanner
						bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
						onClickCloseBanner={closePromoBanner}
					/>
				</Conditional>
				<Section ref={datePickerRef}>
					{hasBookPageInstructions && (
						<Box
							className={css({
								marginTop: 'space.32',
							})}
						>
							<Banner
								variant='default'
								icon={true}
								content={
									<ReactMarkdownRenderer
										markdown={bookPageInstructions}
										addOnlyListStyles
										enableExternalLinksPopup={false}
									/>
								}
								size='large'
								title={strings.IMPORTANT_INFORMATION}
							/>
						</Box>
					)}

					<Conditional if={!isOpenDated}>
						<div>
							<TextBlock
								as='h2'
								color={colors.GREY_DS.G2}
								className='block'
								style={{ marginBottom: '0.3125rem' }}
								typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
							>
								{isSingleTime && isSingleDate
									? strings.VP_TITLE_DATE
									: strings.VP_TITLE_SELECT_DATE}
							</TextBlock>
							<TextBlock
								className='block'
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							>
								{strings.formatString(
									strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
									`${currencyCode} (${currenciesMap[currencyCode]?.localSymbol})`,
								)}
							</TextBlock>
						</div>
						<DateListWrapper
							inventoryData={inventoryData}
							id={id}
							calendarOpenByDefault={isLtt && !selectedDate}
							isLtt={isLtt}
						/>
						<Conditional
							if={
								hasSingleVariant &&
								isReserveNowPayLaterFlowEnabled()
							}
						>
							<RnplBanner
								openKnowMoreModal={() =>
									openKnowMoreModal(
										'RNPL Banner',
										selectedTourId,
									)
								}
							/>
						</Conditional>
						<Conditional if={shouldShowDateLevelBooster}>
							<div
								className={
									hasSingleVariant &&
									isReserveNowPayLaterFlowEnabled()
										? css({
												'& > div:first-child': {
													marginTop: 0,
												},
										  })
										: ''
								}
							>
								<DateLevelLikelyToSellOutScarcityBooster />
							</div>
						</Conditional>
					</Conditional>
				</Section>
				<Conditional
					if={
						(!hasSingleVariant &&
							!isMultiVariantSingleAvailability) ||
						showFilters
					}
				>
					<Section id='variant_selection_section'>
						<Section>{getFilters()}</Section>
						{getHorizontalVariantCards()}
					</Section>
				</Conditional>
				<Conditional if={!pricing && isPriceFetchInProgress}>
					<BrandLoader isLoading />
				</Conditional>

				<RenderOneOf
					positionalConditions={[
						isPriceFetchInProgress,
						freeGuidedTourPresence && hasSingleVariant,
						showTimeListWrapper,
					]}
					noDefault
				>
					<Shimmer />
					<SingleTimeSingleVariantCard />
					<Section>
						<TimeListWrapper
							id={id}
							filterType={filterType}
							tourId={selectedTourId}
							isMultiVariantSingleAvailability={
								isMultiVariantSingleAvailability
							}
							shouldAutoScroll={autoScrollTimeEl}
							toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
							highlight={highlightTimeSelection}
							isTimeDropdownOpen={isTimeDropdownOpen}
							setDefaultOpen={setIsTimeDropdownOpen}
							offsetFromTop={showPaxOnSelectScreen && 204}
						/>
					</Section>
				</RenderOneOf>
				<Conditional
					if={showPaxOnSelectScreen && isPaxOnSelectAvailable}
				>
					<Section>
						<PaxSelectionSection />
					</Section>
				</Conditional>
				<TourSelectionBar
					id={id}
					selectedTourId={
						hasSingleVariant ? firstTour?.id : selectedTourId
					}
					selectedDate={selectedDate}
					hasSingleVariant={hasSingleVariant}
					selectedTime={selectedTime}
					isSingleTime={isSingleTime}
					showPricePerPerson={
						showFilters && isGuidedTourFlow(product)
					}
					displaySelection={
						product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP
					}
					clickToActionLoadingState={
						isLiveInventoryCheckInProgress || isBreakupFetching
					}
					selectedDateFormat='ddd, MMM DD'
					onClick={handleNextClick}
					ctaWidth={showPaxOnSelectScreen ? '17.6875rem' : undefined}
					showPax={
						showPaxOnSelectScreen &&
						breakup &&
						isPaxOnSelectAvailable
					}
					callToActionText={
						showPaxOnSelectScreen && !isPaxOnSelectAvailable
							? strings.SELECT_GUESTS
							: strings.NEXT
					}
				/>
				<LivePriceBanner />
			</SelectScreenWrapper>

			<Conditional if={showLiveInventoryPopup}>
				<LiveInventoryModal
					onClick={onLiveInventoryModalClose}
					onClose={onLiveInventoryModalClose}
				/>
			</Conditional>
			<Conditional if={isKnowMoreModalVisible}>
				<KnowMoreModal
					onClose={() => {
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							'Drawer Type': 'BNPL Know More',
						});

						showCancellationPolicyForTourId.current = undefined;
						setIsKnowMoreModalVisible(false);
					}}
					cancellationText={getCanellationText(
						showCancellationPolicyForTourId.current,
					)}
					pricePayableToday={pricePayableToday}
				/>
			</Conditional>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const inventoryData = getCalendarInventories(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const tourId = getSelectedTourId(state, id);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const { couponCode } = ownProps.router.query;
	const host = getHost(state);
	const domainConfig = getDomainConfig(state);
	const currenciesMap = getCurrenciesMap(state);

	return {
		id,
		params: ownProps.router.query,
		pricing,
		inventoryData,
		product,
		booking,
		tourId,
		languageCode: getCurrentLanguageCode(state),
		isPriceFetchInProgress,
		promoCode: couponCode,
		domainConfig,
		host,
		currenciesMap,
	};
};

const mapDispatchToProps = {
	setSlot: setBookingSlot,
	setBookingTour: setBookingTourId,
	setTime: setBookingTime,
	setBookingVariant: setBookingVariantId,
	changeTimeSelection: setBookingTime,
	changeBookingDate: setBookingDate,
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
