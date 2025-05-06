import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { COLORS } from '@headout/fresh-aer';

import DateList from 'Containers/common/horizontalDateList';

import { ClassCards } from 'Components/common/airportTransfers/sharedTransfersSelectPage/classCards';
import { NoResultsErrorState } from 'Components/common/airportTransfers/sharedTransfersSelectPage/errorState';
import { SearchUnit } from 'Components/common/airportTransfers/sharedTransfersSelectPage/searchUnit';
import BookPageBanner from 'Components/common/bookPageBanner';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { FadeInAnimate } from 'Components/common/fadeInAnimate';
import { SlideInAnimate } from 'Components/common/slideInAnimate';

import { LightningSvg } from 'Assets/svg/desktop/lightning';

import { useOpenFirstLocationField } from 'Hooks/sharedAirportTransfers/useOpenFirstLocationField';
import { useSimulatedLoading } from 'Hooks/sharedAirportTransfers/useSimulatedLoading';
import { useTourFiltering } from 'Hooks/sharedAirportTransfers/useTourFiltering';
import { useUpdateBookingDateIfNotSelected } from 'Hooks/sharedAirportTransfers/useUpdateBookingDateIfNotSet';
import { useUpdateBookingStore } from 'Hooks/sharedAirportTransfers/useUpdateBookingStore';
import usePreviousProps from 'Hooks/usePreviousProps';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { localDateTimeToDayJSDate } from 'Utils/dateUtils';
import {
	getBookPageInstructions,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import { findMatchingToursBasedOnSelection } from 'Utils/sharedAirportTransfer/filteringUtils';
import {
	generateTourIdPropertiesMap,
	getNearestDateWithFromAirportTour,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrenciesMap,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import BottomBar from '../bottomBar';
import TimeList from '../timeList';

import { Section, SelectScreenWrapper, SingleTourTimeList } from './style';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

export const SharedAirportTransferSelectScreenMobile = ({
	subStage,
	children,
}: {
	subStage: string;
	children?: ReactNode;
}) => {
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [calendarComp, setCalendarComp] = useState<ReactNode>(null);
	const [showLoader, setShowLoader] = useState(false);
	const [isNextAvailableDateClick, setIsNextAvailableDateClick] =
		useState(false);
	const [showPromoBanner, setShowPromoBanner] = useState(false);
	const [skipSingleTimeScrollAnimation, setSkipSingleTimeScrollAnimation] =
		useState(true);

	const searchUnitSectionRef = useRef<HTMLDivElement>(null);

	const router = useRouter();
	const { id: productId, lang, couponCode } = router.query;

	const pricing = useSelector(state => getPricing(state, productId));
	const product = useSelector(state => getProduct(state, productId));

	const isPriceFetchInProgress = useSelector(state =>
		getPriceFetchingStatus(state, productId),
	);

	const isPointToPointTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

	const {
		selectedDate: selectedDateFromBooking,
		selectedTime,
		selectedTourId,
		selectedVariantId,
	} = useSelector(state => getBooking(state, productId));

	const [shouldAutoSelectTourId, setShouldAutoSelectTourId] = useState(
		!!selectedTourId,
	);

	const inventoryData = useSelector(state =>
		getCalendarInventories(state, productId),
	);
	const currenciesMap = useSelector(state => getCurrenciesMap(state));
	const domainConfig = useSelector(state => getDomainConfig(state));

	const selectedDate =
		selectedDateFromBooking ||
		getNearestDateWithFromAirportTour(
			pricing?.tours,
			pricing?.availabilities,
		) ||
		inventoryData?.sortedInventoryDates?.[0];

	useUpdateBookingDateIfNotSelected({
		productId: productId as string,
		firstSortedInventoryDate: inventoryData?.sortedInventoryDates?.[0],
		selectedDateFromBooking,
		pricing,
	});

	const availableToursForSelectedDate =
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
		availableToursIdsForSelectedDate: availableToursForSelectedDate || [],
		selectedDate,
		selectedTourId,
	});

	const { isLoading, withSimulateLoading } = useSimulatedLoading(400);

	const prevDate = usePreviousProps(selectedDate);

	const tourIdPropertiesMap = generateTourIdPropertiesMap(pricing?.tours);

	const finalDisplayedTourIds = findMatchingToursBasedOnSelection(
		tourIdPropertiesMap,
		{
			...selectionState,
			TIER: null,
		},
	);

	useEffect(() => {
		if (prevDate !== selectedDate) withSimulateLoading()();
	}, [selectedDate, prevDate]);

	useUpdateBookingStore({
		finalFilteredTourIds,
		pricing,
		productId: parseInt(productId as string),
		selectedDate,
		selectionState,
		disable: !shouldAutoSelectTourId,
		isPointToPointTransfer,
	});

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
		isPointToPointTransfer,
	);

	// Tracking
	useEffect(() => {
		const { couponCode } = router.query;
		if (couponCode) {
			setShowPromoBanner(true);
		}

		const { listingPrice, id } = product;
		if (!listingPrice) return;

		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query.currencyCode,
			toursCount,
			id,
			mbName,
		});
	}, []);

	const isPageLoadTracked = useRef(false);

	useEffect(() => {
		if (!pricing || isPriceFetchInProgress) return;

		if (!isPageLoadTracked.current) {
			isPageLoadTracked.current = true;

			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(product),
			});
		}
	}, [pricing, isPriceFetchInProgress]);

	useEffect(() => {}, []);

	const onMoreDatesClick = () => {
		const isMultiVariant = hasMultipleAvailableVariants(product);
		setShowLoader(true);

		if (!calendarComp)
			import(
				/* webpackChunkName: 'MobileBookingCalendar' */ '../moreDatesPopup'
			).then(component => {
				setIsCalendarOpen(true);
				// @ts-expect-error
				setCalendarComp(component.default);
				setShowLoader(false);
			});
		else {
			setIsCalendarOpen(true);
			setShowLoader(false);
		}

		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': productId,
			'Calendar Type': 'popup',
			'Flow Type': isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	const stage = BOOKING_FLOW_STAGE.SELECT;

	const isSingleTime =
		pricing?.inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]
			?.length === 1;

	const nextStage =
		subStage === '' && !isSingleTime
			? BOOKING_FLOW_SUBSTAGE.TIME
			: BOOKING_FLOW_SUBSTAGE.PAX;

	const nextRoute = getBookingFlowRoute({
		lang,
		stage,
		subStage: nextStage,
		date: selectedDateFromBooking,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		couponCode,
	});

	const nextUrl = getBookingFlowUrl({
		id: productId,
		lang,
		stage,
		subStage: nextStage,
		date: selectedDateFromBooking,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		couponCode,
	});

	useEffect(() => {
		if (selectedTourId) {
			router.prefetch(nextUrl);
		}
	}, [selectedTourId, nextUrl, router]);

	const bookPageInstructions = getBookPageInstructions(product);

	const timeSelectionTitle = getTierSelectionSectionTitle(
		inventoryData?.inventoryMap,
	);

	const currencyCode = product?.listingPrice?.currencyCode;

	const hideTierSelection = (() => {
		if (isPointToPointTransfer) {
			return (
				finalDisplayedTourIds.length === 0 ||
				(selectionState.DIRECTION === 'TO_SOURCE_FROM_DESTINATION' &&
					!selectionState.FROM_SOURCE) ||
				(selectionState.DIRECTION === 'FROM_SOURCE_TO_DESTINATION' &&
					!selectionState.TO_DESTINATION) ||
				selectionState.FROM_SOURCE === selectionState.TO_DESTINATION
			);
		}

		return (
			(potentialPropertyValuesMap?.TERMINAL?.length > 1 &&
				!selectionState.TERMINAL) ||
			(potentialPropertyValuesMap?.DESTINATION?.length > 1 &&
				!selectionState.DESTINATION) ||
			finalFilteredTourIds.length === 0
		);
	})();

	const showShouldShowOnlyOneTicketTypeAvailable = isPointToPointTransfer
		? finalDisplayedTourIds.length === 1
		: !potentialPropertyValuesMap.TIER && !hideTierSelection;

	if (isPriceFetchInProgress) {
		return <BrandLoader isLoading />;
	}

	return (
		<SelectScreenWrapper
			$hasBookPageInstructions={!!bookPageInstructions}
			className='select-screen-page-wrapper m-b-50'
		>
			<Conditional if={showPromoBanner}>
				<PromoBanner
					bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
					onClickCloseBanner={() => setShowPromoBanner(false)}
				/>
			</Conditional>

			{!!bookPageInstructions && (
				<BookPageBanner markdown={bookPageInstructions} />
			)}

			<Section>
				<SearchUnit
					isMobile
					potentialPropertyValuesMap={potentialPropertyValuesMap}
					availableTourIdPropertiesMap={availableTourIdProperitesMap}
					availableTerminals={
						isPointToPointTransfer
							? availableProperitesBasedOnSelection.FROM_SOURCE
							: availableProperitesBasedOnSelection.TERMINAL
					}
					availableDestinations={
						isPointToPointTransfer
							? availableProperitesBasedOnSelection.TO_DESTINATION
							: availableProperitesBasedOnSelection.DESTINATION
					}
					selectionState={selectionState}
					setSelectionState={withSimulateLoading(setSelectionState)}
					selectedDate={selectedDate}
					isTerminalOptionsOpen={isTerminalOptionsOpen}
					setIsTerminalOptionsOpen={setIsTerminalOptionsOpen}
					isDestinationOptionsOpen={isDestinationOptionsOpen}
					setIsDestinationOptionsOpen={setIsDestinationOptionsOpen}
				/>

				<div className='date-select-text'>
					<TextBlock
						as='h2'
						style={{ marginBottom: '0.4rem' }}
						className='block'
						typeSetLabel={TYPE_LABELS.HEADING_XS}
						color={COLORS.GRAY.G1}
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

				<DateList
					// @ts-expect-error TS(2769): No overload matches this call.
					wrapperClassName='date-list-wrap'
					id={productId}
					onClickMoreDates={onMoreDatesClick}
					onClickClosestAvailableDate={setIsNextAvailableDateClick}
					onClose={() => setIsCalendarOpen(false)}
					isNextAvailableDateClick={isNextAvailableDateClick}
					isCalendarOpen={isCalendarOpen}
					isAltFlow
				/>
			</Section>

			<Section ref={searchUnitSectionRef} className='last-section'>
				<div>
					<Conditional if={timeSelectionTitle && !hideTierSelection}>
						<TextBlock
							as='h2'
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
							color={COLORS.GRAY.G1}
						>
							{timeSelectionTitle}
						</TextBlock>
					</Conditional>

					<Conditional if={showShouldShowOnlyOneTicketTypeAvailable}>
						<TextBlock
							as='div'
							color={COLORS.GRAY.G2}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							className='only-one-ticket-text'
						>
							<LightningSvg />{' '}
							{
								strings.SHARED_AIRPORT_TRANSFER
									.ONLY_ONE_TICKET_TYPE_AVAILABLE
							}
						</TextBlock>
					</Conditional>
				</div>

				<Conditional
					if={
						isPointToPointTransfer
							? finalDisplayedTourIds.length === 0
							: finalFilteredTourIds.length === 0
					}
				>
					<NoResultsErrorState
						setSelectionState={setSelectionState}
						availableTourIdPropertiesMap={
							availableTourIdProperitesMap
						}
						potentialPropertyValuesMap={potentialPropertyValuesMap}
						openFirstLocationField={openFirstLocationField}
						sectionRef={searchUnitSectionRef}
					/>
				</Conditional>

				<FadeInAnimate in={!hideTierSelection}>
					<ClassCards
						selectedDate={selectedDate}
						possibleTiers={potentialPropertyValuesMap['TIER']}
						selectionState={selectionState}
						setSelectionState={state => {
							setSkipSingleTimeScrollAnimation(false);
							setSelectionState(state);
							if (selectedTourId && !shouldAutoSelectTourId) {
								router.push(nextRoute, nextUrl);
							}
						}}
						isLoading={isLoading}
						setShouldAutoSelectTourId={setShouldAutoSelectTourId}
						selectedTourId={selectedTourId}
					/>
				</FadeInAnimate>
				<Conditional
					if={
						!!selectedTourId &&
						isSingleTime &&
						(isPointToPointTransfer
							? finalDisplayedTourIds.length !== 0 &&
							  finalDisplayedTourIds.includes(
									String(selectedTourId),
							  ) &&
							  selectionState.FROM_SOURCE !==
									selectionState.TO_DESTINATION
							: finalFilteredTourIds.length !== 0 &&
							  finalFilteredTourIds.includes(
									String(selectedTourId),
							  ))
					}
				>
					<SingleTourTimeList>
						<TimeList
							id={productId}
							tourId={selectedTourId}
							shouldAutoScroll={isSingleTime}
							scrollIntoView={skipSingleTimeScrollAnimation}
						/>
					</SingleTourTimeList>
				</Conditional>
			</Section>

			{children}

			<SlideInAnimate
				in={
					(subStage === '' ||
						subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
					selectedTourId &&
					!isLoading &&
					(isPointToPointTransfer
						? finalDisplayedTourIds.length !== 0 &&
						  finalDisplayedTourIds.includes(
								String(selectedTourId),
						  ) &&
						  availableToursForSelectedDate?.includes(
								selectedTourId,
						  ) &&
						  !!selectionState.TO_DESTINATION &&
						  selectionState.FROM_SOURCE !==
								selectionState.TO_DESTINATION
						: finalFilteredTourIds.length !== 0 &&
						  finalFilteredTourIds.includes(String(selectedTourId)))
				}
				animateDurationInMS={300}
				additionalStyles={{
					position: 'fixed',
					bottom: 0,
					left: 0,
					right: 0,
					zIndex: 1111,
				}}
				enterTransitionDelayString={isSingleTime ? '400ms' : ''}
			>
				<BottomBar
					containerClassName='shared-at-bottom-bar'
					id={productId}
					show={!!selectedTourId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					error={null}
					isOpenDated={false}
					isRevampExp={false}
					tabState={undefined}
					tourId={selectedTourId}
					drawerType={
						subStage === ''
							? 'Main Select Page'
							: MWEB_DRAWER_TYPES.TIME_DRAWER
					}
					subtitleTextOverride={
						!selectedTime
							? localDateTimeToDayJSDate(selectedDate).format(
									'ddd, MMM D',
							  )
							: null
					}
				/>
			</SlideInAnimate>

			{showLoader && !isCalendarOpen && pricing?.inventory ? (
				<BrandLoader isLoading />
			) : null}
		</SelectScreenWrapper>
	);
};

const getTierSelectionSectionTitle = (inventoryMap: any) => {
	if (isUnavailableProduct(inventoryMap)) {
		return null;
	}

	return strings.SHARED_AIRPORT_TRANSFER.SELECT_YOUR_TICKET;
};
