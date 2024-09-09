import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import { setCookie } from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { PaxSelectionSection } from 'Containers/common/paxSelectionSection';
import VariantCardList from 'Containers/common/variantCardList';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import TimeListWrapper from 'Containers/desktop/TimeList/timeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import DateListWrapper from 'Components/common/dateListWrapper';
import { LanguageSelectorWrapper } from 'Components/common/langSelector/selectorWrapper';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import {
	GuidedTourPopup,
	GuidedTourPopupLoader,
} from 'Components/desktop/GuidedTourPopup';
import ImageModal from 'Components/desktop/imageModal';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { CloseMin, InfoIcon, PointFinger } from 'Assets/svg/selectScreen';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import {
	trackDateSelected,
	trackEvent,
	trackPageLoaded,
} from 'Utils/analytics';
import {
	bookingFlowPush,
	checkNonLanguageToursExist,
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
	getDefaultPaxTypeMap,
	getFirstSlotForSelectedTour,
	getLanguageVsTourIdMapping,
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
import { isCalendarDataAvailable } from 'Utils/calendarUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import { getDateWeekRange } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getExitIntentPopupData } from 'Utils/exitIntentExperimentUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import {
	getAvailableInventory,
	getPriceOfSelectedTour,
} from 'Utils/pricingUtils';
import {
	getBookPageInstructions,
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import { generatePotentialPropertyValuesMap } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import {
	getBooking,
	getBreakup,
	getCalendarInventories,
	getCurrenciesMap,
	getCurrentLanguageCode,
	getDomainConfig,
	getHost,
	getIsProductFetching,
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
import { fetchPricingForRange } from 'Thunks/pricing';
import {
	resetBookingStore,
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	EXCLUDED_SUBCAT_IDS_DWEB_SELECT_PAX_EXP,
	FLEXIBLE_START_TIME,
	GUIDED_TOUR_UPGRADE_MAPPING,
	HSID_DEFAULT_VALUE,
	INVENTORY_STATUS,
	NOTIFY_TOAST_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	TIME,
	TOUR_PROPERTIES,
} from 'Constants/constants';
import { ICurrency } from 'Constants/currency';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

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

const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: 1.25rem auto 1rem;
	margin-bottom: -0.5rem;
	grid-column-gap: 0.25rem;
	align-items: center;
	background-color: ${colors.FADED_PALE};
	color: ${colors.GREY_DS.G2};
	padding: 0.75rem;
	padding-right: 0.875rem;
	border-radius: 0.25rem;

	svg {
		height: 1.25rem;
		width: 1.25rem;

		path {
			stroke: ${colors.JOY_MUSTARD_3};
		}
	}

	svg.close-icon {
		cursor: pointer;
		height: 1rem;
		width: 1rem;

		path {
			stroke: ${colors.GREY_DS.G2};
		}
	}

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}

		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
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
	showLangFiltersExperiment?: boolean | null;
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
	showLangFiltersExperiment,
}: SelectScreenProps) => {
	const showLanguageFilters =
		showLangFiltersExperiment &&
		Object.keys(
			generatePotentialPropertyValuesMap(pricing.tours),
		)?.includes(TOUR_PROPERTIES.LANG);

	const dispatch = useDispatch();
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		fetchingBreakup,
	} = booking;
	const { couponCode, wasGuidedTourPopupOpen } = router.query;
	const [isExitIntentPopupOpen, toggleExitIntentPopup] = useState(false);
	const [showDateChangedBanner, toggleDateChangedBanner] = useState(false);
	const [showPromoBanner, setShowPromoBanner] = useState(!!couponCode);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const [isFirstRender, setIsFirstRender] = useState(true);
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] = useState(false);
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);
	const [pageLoadTracked, setPageLoaded] = useState(false);
	const [dateUpdated, setDateUpdated] = useState(false);
	const [showGuidedTourPopup, setShowGuidedTourPopup] = useState(
		wasGuidedTourPopupOpen,
	);
	const [guidedTourExpVariant] = useState<any>(VARIANTS.CONTROL);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = useState(false);
	const pillRef = useRef<HTMLDivElement>(null);
	const isLtt = isLttShow(host);
	const [selectedLanguage, setSelectedLanguage] = useState<string | null>(
		null,
	);

	const [isBreakupFetching, toggleBreakupFetching] = useState(false);
	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: Number(router.query.id),
	});
	const {
		isGuidedTourDetailsFetching,
		guidedTourInventoryData,
		hsid,
		breakup,
	} = useSelector(state => {
		const isGuidedTourDetailsFetching =
			id &&
			GUIDED_TOUR_UPGRADE_MAPPING[id ?? ''] &&
			(getIsProductFetching(
				state,
				GUIDED_TOUR_UPGRADE_MAPPING[id ?? ''].guided_tour_id,
			) ||
				!isCalendarDataAvailable({
					state,
					id: GUIDED_TOUR_UPGRADE_MAPPING[id ?? ''].guided_tour_id,
				}));
		const guidedTourInventoryData =
			!isGuidedTourDetailsFetching &&
			id &&
			getCalendarInventories(
				state,
				GUIDED_TOUR_UPGRADE_MAPPING[id]?.guided_tour_id,
			);
		return {
			isGuidedTourDetailsFetching,
			guidedTourInventoryData,
			hsid: getSandboxID(state),
			breakup: getBreakup(state),
		};
	});

	const currencyCode = product.listingPrice?.currencyCode;

	const showPaxOnSelectScreen = useMemo(() => {
		if (
			EXCLUDED_SUBCAT_IDS_DWEB_SELECT_PAX_EXP.includes(
				product.primarySubCategory?.id,
			) ||
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			showLanguageFilters
		)
			return false;
		return (
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				hsid,
			) === VARIANTS.TREATMENT
		);
	}, [hsid, showLanguageFilters]);

	const [isPaxOnSelectAvailable, toggleShowPaxSelect] = useState(
		Boolean(breakup),
	);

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

	useEffect(() => {
		if (!showGuidedTourPopup || isGuidedTourDetailsFetching || !id) return;
		const sameDateAvailableForGuidedTour =
			guidedTourInventoryData?.sortedInventoryDates?.includes(
				selectedDate,
			);
		const guideTourFirstAvailableDate =
			guidedTourInventoryData.sortedInventoryDates?.[0];
		const guidedTourDate = sameDateAvailableForGuidedTour
			? selectedDate
			: guideTourFirstAvailableDate;
		trackDateSelected({
			eventName: 'Select Page Popup Date Selected',
			tgid: id,
			date: guidedTourDate,
			isDefaultDate: true,
		});
		if (!wasGuidedTourPopupOpen)
			dispatch(
				setBookingDate({
					id: GUIDED_TOUR_UPGRADE_MAPPING[id].guided_tour_id,
					date: guidedTourDate,
				}),
			);
		const dateRange = getDateWeekRange(guidedTourDate);
		dispatch(
			fetchPricingForRange({
				productId: GUIDED_TOUR_UPGRADE_MAPPING[id].guided_tour_id,
				lang: languageCode,
				selectedDate,
				...dateRange,
			}),
		);
		if (!sameDateAvailableForGuidedTour)
			notify.show(
				strings.formatString(
					strings.GUIDED_TOUR_POPUP.ERROR.DATE_CHANGED_AUTOMATICALLY,
					dayjs(guideTourFirstAvailableDate).format('MMM D, YYYY'),
				),
				NOTIFY_TOAST_TYPES.WARN,
				3000,
			);
	}, [showGuidedTourPopup, isGuidedTourDetailsFetching]);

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

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			isLivePricingEnabled,
		});
	}, []);

	useDidUpdateEffect(() => {
		// Reset time selection on date change.
		const { inventoryMap } = inventoryData;
		if (
			isSingleDateProduct(inventoryMap) ||
			!hasMultipleAvailableVariants(product) ||
			hasSingleTimeSlot(inventoryMap, selectedDate, selectedTourId) ||
			showLanguageFilters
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
			(isSingleDateProduct(inventoryMap) ||
				!hasMultipleAvailableVariants(product))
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

	const getLangFilters = useCallback(() => {
		if (!showLanguageFilters || !id) return null;
		return (
			<LanguageSelectorWrapper
				id={id}
				onClosestAvailableClick={onClosestAvailableClick}
				languageSelected={selectedLanguage ?? null}
				setSelectedLanguage={setSelectedLanguage}
				showLoading={isPriceFetchInProgress}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
			/>
		);
	}, [id, selectedLanguage, showLanguageFilters, isPriceFetchInProgress]);

	const isDateAvailable = (date: string) => {
		const inventoryDetails = inventoryMap[date];
		return (
			inventoryDetails?.availableTourIds?.length > 0 &&
			inventoryDetails?.availability !== INVENTORY_STATUS.CLOSED
		);
	};

	const getHorizontalVariantCards = useCallback(() => {
		const languageVsTourIdMapping = getLanguageVsTourIdMapping(pricing);
		if (
			showLanguageFilters &&
			!checkNonLanguageToursExist(pricing) &&
			!selectedLanguage
		)
			return null;
		if (
			showLanguageFilters &&
			!checkNonLanguageToursExist(pricing) &&
			selectedLanguage &&
			languageVsTourIdMapping[selectedLanguage].length === 1
		)
			return null;
		return (
			<>
				<TitlePillWrapper addTopMargin={Boolean(showLanguageFilters)}>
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
						showVariantCardForSingleVariant={showLanguageFilters}
						languageSelected={
							showLanguageFilters ? selectedLanguage : undefined
						}
						isPriceFetchInProgress={isPriceFetchInProgress}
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
		selectedLanguage,
		selectedVariantId,
		setBookingTour,
		setBookingVariant,
		showLanguageFilters,
		isPriceFetchInProgress,
		changeTimeSelection,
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
		return <PageLoader />;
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

	const exitIntentPopupData = getExitIntentPopupData();
	const { inventoryMap } = inventoryData;
	const isSingleTime = hasSingleTimeSlot(
		inventoryMap,
		selectedDate,
		selectedTourId,
	);
	const isSingleDate = isSingleDateProduct(inventoryMap);
	const hasSingleVariant = isSingleVariantProduct(product);
	const firstTour = getFirstAvailableTour({ pricing, selectedDate });
	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			variantList?.length === 1 && variantList[0].isAvailable;
	}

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
			showCustomCheckoutCTA: query.showCustomCheckoutCTA,
		});
	};

	const onClosestAvailableClick = () => {
		toggleDateChangedBanner(true);
		toggleAutoScrollTimeEl(false);
	};

	const closeDateChangedBanner = () => {
		toggleDateChangedBanner(false);
	};

	const onSkipGuidedTourPopup = () => {
		setCookie(null, 'wasGuidedTourPopupSkipped', 'true', {
			path: '/',
			httpOnly: false,
			maxAge: TIME.IN_HOURS,
		});
		removePageQuery('wasGuidedTourPopupOpen');
		handleNextClick(true);
	};

	const handleGuidedTourPopupClose = () => {
		if (!id) return;
		setShowGuidedTourPopup(false);
		dispatch(
			resetBookingStore({
				id: GUIDED_TOUR_UPGRADE_MAPPING[id ?? '']?.guided_tour_id,
			}),
		);
		trackEvent({
			eventName: ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Upgrade Popup',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Close Button',
			'Experiment TGID': id,
			'Experiment Variant ID': selectedVariantId,
			'Guided Tour TGID': GUIDED_TOUR_UPGRADE_MAPPING[id].guided_tour_id,
		});
		onSkipGuidedTourPopup();
	};
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	const handleNextClick = (skippedGuidedTour?: boolean) => {
		const tourId = hasSingleVariant ? firstTour?.id : selectedTourId;
		const variantId = hasSingleVariant
			? firstTour?.variantId
			: selectedVariantId;
		if (
			!skippedGuidedTour &&
			id &&
			GUIDED_TOUR_UPGRADE_MAPPING[id] &&
			(GUIDED_TOUR_UPGRADE_MAPPING[id].ticket_tid.includes(tourId) ||
				GUIDED_TOUR_UPGRADE_MAPPING[id].ticket_variant_id.includes(
					variantId,
				))
		) {
			if (guidedTourExpVariant === VARIANTS.TREATMENT) {
				setShowGuidedTourPopup(true);
				return;
			}
		}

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

	return (
		<div className='desktop-select-screen-page-container'>
			<BookingFlowHeader />
			<Conditional
				if={showGuidedTourPopup && isGuidedTourDetailsFetching}
			>
				<GuidedTourPopupLoader
					onClose={handleGuidedTourPopupClose}
					globalTrackingProperties={{
						'Experiment TGID': id,
						'Experiment Variant ID': selectedVariantId,
						'Guided Tour TGID':
							GUIDED_TOUR_UPGRADE_MAPPING[id ?? '']
								?.guided_tour_id,
					}}
				/>
			</Conditional>
			<Conditional
				if={showGuidedTourPopup && !isGuidedTourDetailsFetching}
			>
				<GuidedTourPopup
					id={GUIDED_TOUR_UPGRADE_MAPPING[id ?? '']?.guided_tour_id}
					imgUrl={GUIDED_TOUR_UPGRADE_MAPPING[id ?? '']?.image_url}
					lang={languageCode}
					onClose={handleGuidedTourPopupClose}
					onSkip={onSkipGuidedTourPopup}
					onCheckoutClick={onCheckoutClick}
					ticketTgid={id}
					ticketVariantId={selectedVariantId}
					selectedTicketPrice={
						getPriceOfSelectedTour({
							pricing,
							selectedDate,
							selectedTime,
							selectedTour: selectedTourId,
						})?.price
					}
					params={params}
					onVariantChange={setBookingVariant}
					onTourClick={setBookingTour}
					onSlotSelect={setSlot}
					setClosestAvailableDate={changeBookingDate}
					setBookingTime={setTime}
				/>
			</Conditional>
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
				<Section>
					{hasBookPageInstructions && (
						<BookPageBanner
							markdown={bookPageInstructions}
							showPromoBanner={showPromoBanner}
						/>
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
							closeDateChangedBanner={closeDateChangedBanner}
						/>
					</Conditional>
				</Section>

				<Conditional
					if={
						(!hasSingleVariant &&
							!isMultiVariantSingleAvailability) ||
						showLanguageFilters
					}
				>
					<Section>
						<Conditional if={showDateChangedBanner}>
							<InfoBanner>
								<InfoIcon />
								<LSpan className='block'>
									{strings.VP_DATE_CHANGED}{' '}
									<b>
										{dayjs(selectedDate).format('MMMM Do')}
									</b>
								</LSpan>
								<CloseMin
									className={'close-icon'}
									onClick={closeDateChangedBanner}
								/>
							</InfoBanner>
						</Conditional>
						<Section>{getLangFilters()}</Section>
						{getHorizontalVariantCards()}
					</Section>
				</Conditional>

				<Conditional if={!pricing && isPriceFetchInProgress}>
					<PageLoader />
				</Conditional>

				<Conditional
					if={
						(isSingleDate ||
							hasSingleVariant ||
							!!selectedVariantId) &&
						!(isSingleTime && isSingleDate) &&
						!isOpenDated
					}
				>
					<Section>
						<TimeListWrapper
							id={id}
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
				</Conditional>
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
					showPricePerPerson={showLanguageFilters}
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
			<ImageModal
				onClose={() => {
					toggleExitIntentPopup(false);
				}}
				onBodyClick={() => {
					copyTextToClipboard(
						exitIntentPopupData.couponCode,
						'Coupon code copied!',
					);
					toggleExitIntentPopup(false);
				}}
				isOpen={isExitIntentPopupOpen}
				imageUrl={exitIntentPopupData.imageUrl}
			/>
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
