import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import Calendar from 'Containers/common/calendar';
import {
	BottomBar,
	DatePaxSelectorContent,
	DatePaxSelectorWrapper,
	LoaderWrapper,
	PaxSelectionContainer,
	SelectionContainer,
	TimeSelectionStepHeader,
	TimeSlotsWrapper,
} from 'Containers/mobile/combinedDateAndPaxSelectionDrawer/style';
import SelectPaxScreenMobile from 'Containers/mobile/selectPaxScreen';

import Conditional from 'Components/common/conditional';
import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker';
import { SingleTimeSlotContainer } from 'Components/common/DvtPicker/styles';
import { FadeInAnimate } from 'Components/common/fadeInAnimate';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { InlineLoader } from 'Components/common/pageLoader/styles';
import TimeListItem from 'Components/common/timeListItem';
import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import { Arrow } from 'Assets/svg/homePage';
import { ClockCircleSvg } from 'Assets/svg/mobile/bookingPage';
import { PaxSvgNew } from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';
import { getBookingFlowRoute, getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getSelectedInventory } from 'Utils/bookingUtils';
import { getCurrency, getPricePayable } from 'Utils/breakupUtils';
import {
	computeDaysTillExperience,
	getHumanReadableDate,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import {
	getBooking,
	getBreakup,
	getCurrentCityTimeZone,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

const CombinedDateAndPaxSelectionDrawer = () => {
	const { query } = useRouter();
	const { id, lang } = query;

	const dispatch = useDispatch();

	const [selectionStep, setStep] = useState<'PAX' | 'DATE' | 'TIME' | null>(
		'PAX',
	);
	const [showHeader, setShowHeader] = useState(true);
	const timeoutRef = useRef<NodeJS.Timeout>();
	const setSelectionStep = (step: 'PAX' | 'DATE' | 'TIME') => {
		setStep(null);
		setShowHeader(false);
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}
		const id = setTimeout(() => {
			setStep(step);
			if (step !== 'DATE') {
				setShowHeader(true);
			}
		}, 300);
		timeoutRef.current = id;
	};
	const [hasScrolled, setHasScrolled] = useState(false);
	const datePaxSelectorWrapperRef = useRef<HTMLDivElement>(null);

	const {
		languageCode,
		product,
		breakup,
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
		pricing,
		booking,
		timezone,
	} = useSelector(state => {
		return {
			languageCode: getCurrentLanguageCode(state),
			currencyCode: getCurrentCurrency(state),
			selectedVariantId: getSelectedVariantId(state, id),
			selectedDate: getSelectedDate(state, id),
			selectedTime: getSelectedTime(state, id),
			selectedTourId: getSelectedTourId(state, id),
			product: getProduct(state, id),
			breakup: getBreakup(state, id),
			pricing: getPricing(state, id),
			booking: getBooking(state, id),
			timezone: getCurrentCityTimeZone(state),
		};
	});

	const { selectionMap, groupSize } = booking ?? {};
	const { sortedInventoryDatesByTour } = pricing ?? {};

	const timeSlots = useMemo(() => {
		if (!(selectedVariantId && selectedDate && pricing)) return [];
		return (
			getTimeSlotsList({
				id,
				product,
				pricing,
				booking,
				timeInventoryMap: getTimeInvMap(
					product,
					pricing,
					selectedDate,
					selectedTourId,
				),
			}) ?? []
		);
	}, [
		selectedVariantId,
		selectedDate,
		pricing,
		id,
		product,
		booking,
		selectedTourId,
	]);

	const onTimeSelected = ({
		startTime,
		tgid,
	}: {
		startTime: string | null;
		tgid: number;
	}) => {
		dispatch(
			setBookingTime({
				id: tgid,
				time: startTime,
				defaultSelection: false,
			}),
		);
	};

	const currency = getCurrency(breakup);
	const pricePayable = getPricePayable(breakup);
	const priceAsString = formatPrice(pricePayable, currency);

	const { variants, name } = product;
	const selectedVariant = variants.find(
		(variant: any) => variant.id === selectedVariantId,
	);
	const { name: variantName } = selectedVariant ?? {};

	const timeSlotCards = useMemo(() => {
		if (!timeSlots) return null;
		return timeSlots.map((slot: any) => {
			const {
				id,
				key,
				timeSlot,
				priceTag,
				hasSingleVariant,
				duration,
				inventoryType,
				inventory,
				tour,
				openCloseTime,
			} = slot;

			return (
				<TimeListItem
					tgid={id as string}
					key={key}
					timeSlot={timeSlot}
					isActive={selectedTime === timeSlot}
					priceTag={priceTag}
					singleTimeSlotMode={timeSlots?.length === 1}
					hasSingleVariant={hasSingleVariant}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={inventory}
					tour={tour}
					onDropDownItemSelect={() => {
						onTimeSelected({
							tgid: Number(id),
							startTime: timeSlot,
						});
						setSelectionStep('PAX');
					}}
				/>
			);
		});
	}, [timeSlots, selectedTime]);

	const header = (
		<FadeInAnimate
			in={!!showHeader}
			animateDuration={300}
			animateTimingFunction='ease-in-out'
		>
			{selectionStep === 'TIME' ? (
				<TimeSelectionStepHeader>
					<span
						className='back'
						onClick={() => setSelectionStep('PAX')}
					>
						<Arrow />
					</span>
					<span className='text'>
						{strings.SELECT_PREFERRED_TIME}
					</span>
				</TimeSelectionStepHeader>
			) : variants.length > 1 ? (
				variantName
			) : (
				name
			)}
		</FadeInAnimate>
	);

	const inventory = getSelectedInventory(pricing, booking);

	const nextRoute = getBookingFlowRoute({
		lang,
		stage: BOOKING_FLOW_STAGE.CHECKOUT,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		hohoExperimentVariant: VARIANTS.TREATMENT,
		pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
	});
	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage: BOOKING_FLOW_STAGE.CHECKOUT,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		hohoExperimentVariant: VARIANTS.TREATMENT,
		pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
	});

	const onCalendarDateSelected = ({
		date,
	}: {
		date: string;
		tourId: number;
		id: number;
	}) => {
		const timeslots = getTimeSlotsList({
			id,
			product,
			pricing,
			booking,
			timeInventoryMap: getTimeInvMap(
				product,
				pricing,
				date,
				Number(selectedTourId),
			),
		});

		dispatch(
			setBookingSlot({
				id: id as string,
				time: timeslots?.[0]?.timeSlot,
				tourId: Number(selectedTourId),
				pricing,
			}),
		);
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: computeDaysTillExperience(
				date,
				timezone,
			),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Calendar',
		});
	};

	useEffect(() => {
		if (selectionStep === 'PAX') {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type': 'Pax selection',
			});
		}
	}, [selectionStep]);

	useEffect(() => {
		if (
			!sortedInventoryDatesByTour?.[selectedTourId]?.includes(
				selectedDate,
			)
		) {
			Router.back();
		}
	}, [sortedInventoryDatesByTour, selectedDate]);

	useEffect(() => {
		if (!datePaxSelectorWrapperRef.current) return;

		const popupBody = datePaxSelectorWrapperRef.current.querySelector(
			'.slideup-popup-slide-body .fade-in-animate',
		);

		const checkIfScrolled = () => {
			if ((popupBody?.scrollTop ?? 0) > 20) {
				setHasScrolled(true);
			} else {
				setHasScrolled(false);
			}
		};
		popupBody?.addEventListener?.('scroll', checkIfScrolled, {
			passive: true,
		});

		return () => {
			popupBody?.removeEventListener?.('scroll', checkIfScrolled);
		};
	}, []);

	return (
		<DatePaxSelectorWrapper
			ref={datePaxSelectorWrapperRef}
			$hasScrolled={hasScrolled}
			$selectionStep={selectionStep as string}
		>
			<SlideUpPopup
				heading={header}
				showHeading={showHeader}
				popupHeight='85vh'
				showCloseButton={selectionStep === 'PAX'}
				onClose={() => {
					Router.back();
				}}
			>
				<FadeInAnimate
					in={!showHeader}
					animateDuration={200}
					animateTimingFunction='ease-in-out'
				>
					<LoaderWrapper>
						<InlineLoader />
					</LoaderWrapper>
				</FadeInAnimate>

				<FadeInAnimate
					in={!!selectionStep}
					animateDuration={300}
					animateTimingFunction='ease-in-out'
				>
					<Conditional if={selectionStep === 'PAX'}>
						<Conditional if={inventory}>
							<DatePaxSelectorContent>
								<SelectionContainer
									onClick={() => {
										trackEvent({
											eventName:
												SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
											Label: 'Edit',
										});
										setSelectionStep('DATE');
									}}
								>
									<span className='selection'>
										<CalendarIcon />
										{selectedDate
											? getHumanReadableDate(
													selectedDate,
													languageCode,
													'ddd, MMM D, YYYY',
											  )
											: strings.SELECT_PREFERRED_DATE}
									</span>
									<span className='edit'>
										{strings.CMN_EDIT}
									</span>
								</SelectionContainer>

								<Conditional if={timeSlots.length > 1}>
									<SelectionContainer
										onClick={() => {
											trackEvent({
												eventName:
													SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
												Label: 'Edit Time',
											});
											setSelectionStep('TIME');
										}}
									>
										<span className='selection'>
											<ClockCircleSvg />
											{selectedTime
												? getHumanReadableTime(
														selectedTime,
												  )
												: strings.SELECT_PREFERRED_TIME}
										</span>
										<span className='edit'>
											{strings.CMN_EDIT}
										</span>
									</SelectionContainer>
								</Conditional>

								<Conditional if={timeSlots.length === 1}>
									<SingleTimeSlotAvailable
										startTime={
											timeSlots?.[0]?.inventory?.startTime
										}
										endTime={
											timeSlots?.[0]?.inventory?.endTime
										}
										selectedInventoryType={
											timeSlots?.[0]?.inventoryType
										}
										duration={timeSlots?.[0]?.duration}
										singleVariant={variants.length === 1}
									/>
								</Conditional>

								<PaxSelectionContainer>
									<div className='header'>
										<PaxSvgNew />
										{strings.CP_SELECT_NUMBER_OF_TIX}
									</div>
									<div className='selection'>
										<SelectPaxScreenMobile
											// @ts-ignore
											disableBottomBar={true}
											showInFullPage={true}
											shouldShowRemainingAvailabilityText={
												false
											}
										/>
									</div>
								</PaxSelectionContainer>
							</DatePaxSelectorContent>
						</Conditional>
						{/* <Conditional if={!inventory}>
							<LoaderWrapper>
								<InlineLoader />
							</LoaderWrapper>
						</Conditional> */}
					</Conditional>
					<Conditional if={selectionStep === 'TIME'}>
						<TimeSlotsWrapper>{timeSlotCards}</TimeSlotsWrapper>
					</Conditional>
					<Conditional if={selectionStep === 'DATE'}>
						<Calendar
							id={id}
							onClose={() => {
								setSelectionStep('PAX');
							}}
							changeQueryOnSelection={true}
							animateClosing={false}
							animateOpening={false}
							disableTourChange
							showOverlay={false}
							trackDateSelected={onCalendarDateSelected}
							shouldNotFireCalendarOpenEvents
						/>
					</Conditional>

					<Conditional if={selectionStep === 'PAX'}>
						<BottomBar>
							<div className='total-payable'>
								<span className='text'>
									{strings.CP_TOTAL_PAYABLE}
								</span>
								<span className='price'>{priceAsString}</span>
							</div>
							<Button
								size='medium'
								color='purps'
								variant='primary'
								text={strings.NEXT}
								onClick={() => {
									trackEvent({
										eventName:
											SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
										Label: strings.COMBO_UPSELL
											.PROCEED_TO_CHECKOUT,
									});
									Router.push(nextRoute, nextUrl);
								}}
							/>
						</BottomBar>
					</Conditional>
				</FadeInAnimate>
			</SlideUpPopup>
		</DatePaxSelectorWrapper>
	);
};

export default CombinedDateAndPaxSelectionDrawer;
