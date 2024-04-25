import { useEffect, useRef, useState } from 'react';
import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { COLORS } from '@headout/fresh-aer';

import { ClassCards } from 'Components/common/airportTransfers/sharedTransfersSelectPage/classCards';
import { NoResultsErrorState } from 'Components/common/airportTransfers/sharedTransfersSelectPage/errorState';
import { SearchUnit } from 'Components/common/airportTransfers/sharedTransfersSelectPage/searchUnit';
import Conditional from 'Components/common/conditional';
import DateListWrapper from 'Components/common/dateListWrapper';
import { FadeInAnimate } from 'Components/common/fadeInAnimate';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { CloseMin, InfoIcon } from 'Assets/svg/selectScreen';

import { useOpenFirstLocationField } from 'Hooks/sharedAirportTransfers/useOpenFirstLocationField';
import { useSimulatedLoading } from 'Hooks/sharedAirportTransfers/useSimulatedLoading';
import { useTourFiltering } from 'Hooks/sharedAirportTransfers/useTourFiltering';
import { useUpdateBookingDateIfNotSelected } from 'Hooks/sharedAirportTransfers/useUpdateBookingDateIfNotSet';
import { useUpdateBookingStore } from 'Hooks/sharedAirportTransfers/useUpdateBookingStore';
import useABTesting from 'Hooks/useABTesting';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	getFirstSlotForSelectedTour,
	hasSingleTimeSlot,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getNearestDateWithFromAirportTour } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrenciesMap,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setBookingSlot,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_FLOW_STAGE, FLEXIBLE_START_TIME } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import BookingFlowHeader from '../bookingFlowHeader';
import TimeListWrapper from '../TimeList/timeList';

import {
	InfoBanner,
	MainContainer,
	MainContentWrapper,
	Section,
} from './style';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

export const SharedAirportTransferSelectScreenDesktop = () => {
	const [highlightTimeSelection, setHighlightTimeSelection] = useState(false);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const [shouldScrollToTimeSelection, setShouldScrollToTimeSelection] =
		useState(false);

	const [
		showSingleLocationOptionToastOnDesktop,
		setShowSingleLocationOptionToastOnDesktop,
	] = useState({
		text: '',
		show: false,
	});

	const tierSelectionUnit = useRef<HTMLDivElement>(null);

	const router = useRouter();
	const { id: productId, couponCode } = router.query;

	const [showPromoBanner, setShowPromoBanner] = useState(!!couponCode);

	const product = useSelector(state => getProduct(state, productId));
	const currencyCode = product.listingPrice?.currencyCode;

	const currenciesMap = useSelector(getCurrenciesMap);

	const isPriceFetchInProgress = useSelector<RootStateOrAny, boolean>(state =>
		getPriceFetchingStatus(state, productId),
	);

	const pricing = useSelector((state: any) => getPricing(state, productId));

	const {
		selectedTime,
		selectedDate: selectedDateFromBooking,
		selectedTourId,
		selectedVariantId,
	} = useSelector(state => getBooking(state, productId));

	const abTestingVariant = useABTesting({
		EXPERIMENT_TYPE:
			EXPERIMENT_NAMES.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER,
	});

	const [shouldAutoSelectTourId, setShouldAutoSelectTourId] = useState(
		!!selectedTourId,
	);

	const inventoryData = useSelector(state =>
		getCalendarInventories(state, productId),
	);

	const firstSortedInventoryDate = inventoryData?.sortedInventoryDates?.[0];

	const selectedDate =
		selectedDateFromBooking ||
		getNearestDateWithFromAirportTour(
			pricing?.tours,
			pricing?.availabilities,
		) ||
		firstSortedInventoryDate;

	useUpdateBookingDateIfNotSelected({
		productId: productId as string,
		firstSortedInventoryDate,
		selectedDateFromBooking,
		pricing,
	});

	const availableToursIdsForSelectedDate =
		inventoryData?.inventoryMap?.[selectedDate]?.availableTourIds;

	const {
		potentialPropertyValuesMap,
		availableTourIdProperitesMap,
		selectionState,
		setSelectionState,
		availableProperitesBasedOnSelection,
		finalFilteredTourIds,
	} = useTourFiltering({
		pricing,
		availableToursIdsForSelectedDate,
		selectedDate,
		selectedTourId,
	});

	useUpdateBookingStore({
		finalFilteredTourIds,
		pricing,
		productId: parseInt(productId as string),
		selectedDate,
		selectionState,
		disable:
			!shouldAutoSelectTourId &&
			abTestingVariant !==
				VARIANTS.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER_TREATMENT,
	});

	const isSingleTime = hasSingleTimeSlot(
		pricing?.inventoryMap,
		selectedDate,
		selectedTourId,
	);

	useEffect(() => {
		if (selectedTime && !isSingleTime) {
			setIsTimeDropdownOpen(false);
		}
	}, [selectedTime, isSingleTime]);

	const dispatch = useDispatch();

	useEffect(() => {
		if (highlightTimeSelection && selectedTime) {
			setHighlightTimeSelection(false);
		}
	}, [highlightTimeSelection, selectedTime]);

	const {
		isTerminalOptionsOpen,
		setIsTerminalOptionsOpen,
		isDestinationOptionsOpen,
		setIsDestinationOptionsOpen,
		openFirstLocationField,
	} = useOpenFirstLocationField(
		potentialPropertyValuesMap,
		selectionState,
		selectedDate,
	);

	const { isLoading, withSimulateLoading } = useSimulatedLoading(700);

	useDidUpdateEffect(() => {
		withSimulateLoading()();
	}, [selectedDate]);

	useEffect(() => {
		if (!isSingleTime) {
			setShouldScrollToTimeSelection(true);
		}
	}, [isSingleTime]);

	// Tracking
	useEffect(() => {
		const { listingPrice } = product;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const { tours } = pricing;
		const toursCount = tours?.length;

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id: productId,
		});
	}, []);

	const onCheckoutClick = () => {
		const tourId = selectedTourId.toString();
		const variantId = selectedVariantId.toString();

		if (
			!selectedTime ||
			!validateTimeSelection(pricing, selectedDate, selectedTime)
		) {
			setHighlightTimeSelection(true);
			setIsTimeDropdownOpen(true);
			setShouldScrollToTimeSelection(true);
			return;
		}

		if (selectedTime === FLEXIBLE_START_TIME) {
			const { startTime } = getFirstSlotForSelectedTour({
				pricing,
				selectedDate,
				tourId,
			});

			dispatch(
				setBookingSlot({
					id: productId,
					time: startTime,
					pricing,
					tourId: parseInt(tourId),
				}),
			);
		} else {
			dispatch(
				setBookingSlot({
					id: productId,
					time: selectedTime,
					pricing,
					tourId: parseInt(tourId),
				}),
			);
		}

		dispatch(
			setBookingTourId(
				{
					id: productId,
					tourId: parseInt(tourId),
					defaultSelection: true,
				},
				false,
			),
		);
		dispatch(
			setBookingVariantId({
				id: productId,
				variantId: parseInt(variantId),
				defaultSelection: true,
			}),
		);

		bookingFlowPush({
			id: productId,
			lang: router.query.lang || 'en',
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
			couponCode,
		});
	};

	const hideTierSelection =
		(potentialPropertyValuesMap.TERMINAL?.length > 1 &&
			!selectionState.TERMINAL) ||
		(potentialPropertyValuesMap.DESTINATION.length > 1 &&
			!selectionState.DESTINATION) ||
		finalFilteredTourIds.length === 0;

	const showTimeListSection =
		!!selectedVariantId && !isPriceFetchInProgress && !isLoading;

	if (!abTestingVariant || isPriceFetchInProgress) return <PageLoader />;

	return (
		<>
			<BookingFlowHeader />

			<MainContainer>
				<MainContentWrapper showPromoBanner={showPromoBanner}>
					<Conditional if={showPromoBanner}>
						<PromoBanner
							bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
							onClickCloseBanner={() => setShowPromoBanner(false)}
						/>
					</Conditional>

					<Conditional
						if={showSingleLocationOptionToastOnDesktop.show}
					>
						<InfoBanner>
							<InfoIcon />
							<LSpan className='block'>
								{showSingleLocationOptionToastOnDesktop.text}
							</LSpan>
							<CloseMin
								className={'close-icon'}
								onClick={() =>
									setShowSingleLocationOptionToastOnDesktop({
										text: '',
										show: false,
									})
								}
							/>
						</InfoBanner>
					</Conditional>

					<Section>
						<SearchUnit
							selectedDate={selectedDate}
							potentialPropertyValuesMap={
								potentialPropertyValuesMap
							}
							availableTourIdPropertiesMap={
								availableTourIdProperitesMap
							}
							availableTerminals={
								availableProperitesBasedOnSelection.TERMINAL
							}
							availableDestinations={
								availableProperitesBasedOnSelection.DESTINATION
							}
							selectionState={selectionState}
							setSelectionState={withSimulateLoading(
								setSelectionState,
							)}
							isTerminalOptionsOpen={isTerminalOptionsOpen}
							setIsTerminalOptionsOpen={setIsTerminalOptionsOpen}
							isDestinationOptionsOpen={isDestinationOptionsOpen}
							setIsDestinationOptionsOpen={
								setIsDestinationOptionsOpen
							}
							showSingleLocationToastOnDesktop={
								setShowSingleLocationOptionToastOnDesktop
							}
						/>

						<div>
							<TextBlock
								as='h2'
								color={COLORS.GRAY.G1}
								className='block date-heading'
								typeSetLabel={TYPE_LABELS.HEADING_SMALL}
							>
								{strings.VP_TITLE_SELECT_DATE}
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
							id={productId}
							isLtt={false}
							isAltFlow
						/>
					</Section>

					<Conditional if={!pricing && isPriceFetchInProgress}>
						<PageLoader />
					</Conditional>

					<Section
						ref={tierSelectionUnit}
						$showBottomBorder={!showTimeListSection}
					>
						<FadeInAnimate in={!hideTierSelection}>
							<TextBlock
								as='div'
								color={COLORS.GRAY.G1}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_SMALL}
							>
								{
									strings.SHARED_AIRPORT_TRANSFER
										.SELECT_YOUR_TICKET
								}
							</TextBlock>

							<Conditional if={!potentialPropertyValuesMap.TIER}>
								<TextBlock
									as='div'
									color={COLORS.GRAY.G2}
									typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
									className='only-one-ticket-text'
								>
									<LightningSvg />{' '}
									{
										strings.SHARED_AIRPORT_TRANSFER
											.ONLY_ONE_TICKET_TYPE_AVAILABLE
									}
								</TextBlock>
							</Conditional>
						</FadeInAnimate>

						<Conditional if={finalFilteredTourIds.length === 0}>
							<NoResultsErrorState
								setSelectionState={setSelectionState}
								inventoryForSelectedDate={
									pricing?.inventoryMap?.[selectedDate]
								}
								availableTourIdPropertiesMap={
									availableTourIdProperitesMap
								}
								potentialPropertyValuesMap={
									potentialPropertyValuesMap
								}
								openFirstLocationField={openFirstLocationField}
								sectionRef={tierSelectionUnit}
								abTestingVariant={abTestingVariant}
							/>
						</Conditional>

						<FadeInAnimate in={!hideTierSelection} noAnimateOnExit>
							<ClassCards
								selectedDate={selectedDate}
								possibleTiers={
									potentialPropertyValuesMap['TIER']
								}
								selectionState={selectionState}
								setSelectionState={setSelectionState}
								selectedTourId={selectedTourId}
								shouldAutoSelectTier={
									abTestingVariant ===
									VARIANTS.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER_TREATMENT
								}
								setShouldAutoSelectTourId={
									setShouldAutoSelectTourId
								}
								isLoading={isLoading}
							/>
						</FadeInAnimate>
					</Section>

					<FadeInAnimate in={showTimeListSection}>
						<Section $showBottomBorder={false}>
							<TimeListWrapper
								id={productId}
								tourId={selectedTourId}
								isMultiVariantSingleAvailability={false}
								shouldAutoScroll={
									!isSingleTime &&
									!hideTierSelection &&
									shouldScrollToTimeSelection
								}
								disableScroll={
									shouldScrollToTimeSelection || isSingleTime
								}
								highlight={highlightTimeSelection}
								isTimeDropdownOpen={isTimeDropdownOpen}
								setDefaultOpen={setIsTimeDropdownOpen}
								scrollIntoView={!isSingleTime}
							/>
						</Section>
					</FadeInAnimate>

					<FadeInAnimate in={!!selectedTourId && !isLoading}>
						<Section className='tour-selection-section'>
							<TourSelectionBar
								id={productId}
								selectedTourId={selectedTourId}
								selectedDate={selectedDate}
								hasSingleVariant={false}
								selectedTime={selectedTime}
								isSingleTime={isSingleTime}
								displaySelection={true}
								clickToActionLoadingState={false}
								selectedDateFormat='ddd, MMM DD'
								onClick={onCheckoutClick}
								containerClassName='tour-selection-bar'
								disableScroll={true}
							/>
						</Section>
					</FadeInAnimate>
				</MainContentWrapper>
			</MainContainer>
		</>
	);
};
