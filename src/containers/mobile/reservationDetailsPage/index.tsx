import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import { ReservationSeatmap } from 'Containers/common/reservationSeatmap';
import {
	ModalCTAWrapper,
	ReleaseModalWrapper,
} from 'Containers/common/reservationSelectScreen';
import {
	BookingDetails,
	BookingDetailsContainer,
	BookingDetailsHeading,
	BookingIconTextWrapper,
	BookingTotalPayableWrapper,
	BottomBar,
	ModalCTASectionWrapper,
	PageWrapper,
	SeatmapContainer,
	SeatmapSvgContainer,
	TicketBody,
	TicketHeader,
	TicketWrapper,
	TotalPayableRightSection,
} from 'Containers/mobile/reservationDetailsPage/styles';

import Conditional from 'Components/common/conditional';
import Timer from 'Components/common/timer';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { CalendarIcon, ClockIcon, UserIcon } from 'Assets/svg/bookingPage';
import { SeatmapExpand } from 'Assets/svg/mobile/bookingPage';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
	mapBroadwayInboundSectionColors,
	mapBroadwayInboundSectionName,
	mapBroadwayInboundSectionToDisplayName,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BROADWAY_TIMER_DEFAULT,
	CTA_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ReleaseSwipeSheet = ({
	handleSeatsRelease,
	toggleModal,
	expiryTime,
}: {
	handleSeatsRelease: () => void;
	toggleModal: (state: any) => void;
	expiryTime: Date;
}) => {
	useEffect(() => {
		trackEvent({
			eventName: 'Select Page Drawer Opened',
			'Drawer Type': 'release',
		});
	}, []);

	return (
		<SlideUpPopup
			popupHeight='34rem'
			showHeading={false}
			bodyStyles={{ padding: 0 }}
			wrapperStyles={{ padding: 0 }}
			onClose={() => {
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': 'release',
				});
				toggleModal(false);
			}}
		>
			<Timer
				//@ts-expect-error
				duration={BROADWAY_TIMER_DEFAULT}
				text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
				expiryTime={expiryTime}
				isModal
			/>
			<ReleaseModalWrapper>
				<h3 className='modal-content-heading'>
					{strings.BROADWAY_SELECT.RELEASE_SEATS_CONFIRMATION_HEADING}
				</h3>
				<p className='modal-content-text'>
					{strings.BROADWAY_SELECT.RELEASE_SEATS_CONFIRMATION_TEXT}
				</p>
			</ReleaseModalWrapper>
			<ModalCTASectionWrapper>
				<ModalCTAWrapper>
					<Button
						color='purps'
						size='medium'
						variant='tertiary'
						text={
							strings.BROADWAY_SELECT.RELEASE_SEATS_DENY_CTA_TEXT
						}
						onClick={() => {
							trackEvent({
								eventName: 'Select Page CTA Clicked',
								Label: 'Keep',
								'Drawer Type': 'release',
							});
							trackEvent({
								eventName: 'Select Page Drawer Closed',
								'Drawer Type': 'release',
							});
							toggleModal(false);
						}}
					/>
				</ModalCTAWrapper>
				<ModalCTAWrapper>
					<Button
						color='purps'
						size='medium'
						variant='primary'
						text={
							strings.BROADWAY_SELECT
								.RELEASE_SEATS_CONFIRM_CTA_TEXT
						}
						onClick={() => {
							trackEvent({
								eventName: 'Select Page CTA Clicked',
								Label: 'Release',
								'Drawer Type': 'release',
							});
							handleSeatsRelease();
						}}
					/>
				</ModalCTAWrapper>
			</ModalCTASectionWrapper>
		</SlideUpPopup>
	);
};

const TimeOutSwipeSheet = ({ handleClick }: { handleClick: () => void }) => {
	useEffect(() => {
		trackEvent({
			eventName: 'Select Page Drawer Opened',
			'Drawer Type': 'release',
		});
	}, []);
	return (
		<SlideUpPopup
			popupHeight='26.82rem'
			showHeading={false}
			bodyStyles={{ padding: 0 }}
			wrapperStyles={{ padding: 0 }}
			onClose={handleClick}
		>
			<ReleaseModalWrapper>
				<h3 className='modal-content-heading'>
					{strings.BROADWAY_SELECT.TIMEOUT_HEADING}
				</h3>
				<p className='modal-content-text'>
					{strings.BROADWAY_SELECT.TIMEOUT_TEXT}
				</p>
			</ReleaseModalWrapper>
			<ModalCTASectionWrapper>
				<ModalCTAWrapper>
					<Button
						color='purps'
						size='medium'
						variant='primary'
						text={strings.BROADWAY_SELECT.SOLDOUT_CTA_TEXT}
						onClick={handleClick}
					/>
				</ModalCTAWrapper>
			</ModalCTASectionWrapper>
		</SlideUpPopup>
	);
};

const ReservationDetailsPage = ({ isDesktop }: { isDesktop: boolean }) => {
	const router = useRouter();
	const { id, seatmapOpen, lang } = router.query as any;

	const { booking, product, pricing } = useSelector(state => ({
		booking: getBooking(state, id),
		product: getProduct(state, id),
		pricing: getPricing(state, id),
	}));

	const [seatmapExpanded, toggleSeatmap] = useState(false);
	const [displayModal, toggleModal] = useState<false | 'release' | 'timeout'>(
		false,
	);

	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const { inventoryMapByDateTime, currency } = pricing;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
		selectionMap,
	);
	const { name: productName } = product;
	const savedSessions = JSON.parse(read('reservationSessions'));
	const seatsObject = savedSessions?.[id]?.[selectedVariantId]?.seats;
	const selectedSeatsInfo = `${seatsObject?.map(({ row, seatNumbers }: any) =>
		seatNumbers.map((seatNum: any) => ` ${row}${seatNum}`),
	)}`;
	let expiryTime = new Date(
		savedSessions?.[id]?.[selectedVariantId]?.reserveSessionExpiry,
	);
	const sectionName = mapBroadwayInboundSectionName(
		seatsObject?.[0]?.section ?? '',
	);
	const people = getValidBroadwayPax(
		pricing,
		selectedDate,
		selectedTime,
		selectionMap,
	);

	const getVariantPrice = () => {
		const selectedTour = inventoryMapByDateTime[selectedDate][
			selectedTime
		].find((tour: any) => tour.tourId === selectedTourId);
		if (!selectedTour) return null;
		const price = getListingPriceFromPriceProfile(
			selectedTour.priceProfile,
		);
		return formatPrice(numPax * price, currency);
	};

	const trackCTAClickedEvent = (label: string) => {
		trackEvent({
			eventName: 'Select Page Popup CTA Clicked',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: label,
		});
		trackEvent({
			eventName: 'Select Page CTA Clicked',
			'Drawer Type': 'confirmation',
			[ANALYTICS_PROPERTIES.LABEL]: label,
		});
	};

	const handleSvgClick = () => {
		toggleSeatmap(true);
		trackEvent({
			eventName: 'Seatmap Expanded',
		});
		router.push(`${router.asPath}?seatmapOpen=true`, undefined, {
			shallow: true,
		});
	};

	const handleCancelClick = () => {
		toggleModal('release');
		trackCTAClickedEvent(CTA_TYPE.CANCEL);
	};

	const handleBackClick = () => {
		toggleSeatmap(false);
		trackCTAClickedEvent(CTA_TYPE.BACK);
		router.back();
	};

	const onTimerOver = () => {
		toggleModal('timeout');
	};

	const handleSeatsRelease = () => {
		remove('reservationSessions');
		if (seatmapExpanded) router.back();
		router.back();
	};

	const handleConfirmClick = () => {
		trackCTAClickedEvent(CTA_TYPE.CONFIRM);
		bookingFlowPush({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery(people),
		});
	};

	const onHandleTimeoutClick = () => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			'Drawer Type': 'timeout',
		});
		handleSeatsRelease();
	};

	useEffect(() => {
		if (seatmapOpen === 'true') toggleSeatmap(true);
		else toggleSeatmap(false);
	}, [seatmapOpen]);

	useEffect(() => {
		if (seatsObject?.length && selectedTourId && selectedVariantId)
			trackEvent({
				eventName: 'Select Page Drawer Opened',
				'Drawer Type': 'confirmation',
				'Tour Id': selectedTourId,
				'Variant Id': selectedVariantId,
				'Seat Row': seatsObject[0]?.row,
				'Seat Number': seatsObject[0]?.seatNumbers[0],
				'Seat Section Code': seatsObject[0]?.section,
			});
	}, [seatsObject, selectedTourId, selectedVariantId]);

	return (
		<>
			<PageWrapper>
				<Timer
					//@ts-expect-error
					duration={BROADWAY_TIMER_DEFAULT}
					text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
					onTimeOver={onTimerOver}
					expiryTime={expiryTime}
					isModal
				/>
				<Conditional if={seatmapExpanded}>
					<SeatmapSvgContainer data-qa-marker='broadway-seatmap-svg-container'>
						<ReservationSeatmap
							key='expanded-seatmap'
							isDesktop={isDesktop}
							id={id}
							seatsObject={seatsObject}
							showMinimap
						/>
					</SeatmapSvgContainer>
				</Conditional>
				<Conditional if={!seatmapExpanded}>
					<BookingDetailsContainer data-qa-marker='broadway-booking-details-container'>
						<BookingDetailsHeading data-qa-marker='broadway-booking-details-heading'>
							{productName}
						</BookingDetailsHeading>
						<BookingDetails data-qa-marker='broadway-booking-details'>
							<BookingIconTextWrapper data-qa-marker='broadway-booking-details-date-icon'>
								<CalendarIcon data-qa-marker='broadway-booking-details-date-icon' />
								<p
									data-qa-marker='broadway-booking-details-date-value'
									className='block'
								>
									{getSelectSlotDateTimeString(
										booking,
										pricing,
										'EN',
										false,
									)}
								</p>
							</BookingIconTextWrapper>
							<BookingIconTextWrapper data-qa-marker='broadway-booking-details-time-icon'>
								<ClockIcon data-qa-marker='broadway-booking-details-time-icon' />
								<p
									data-qa-marker='broadway-booking-details-time-value'
									className='block'
								>
									{getHumanReadableTime(selectedTime)}
								</p>
							</BookingIconTextWrapper>
							<BookingIconTextWrapper>
								<UserIcon data-qa-marker='broadway-booking-details-pax-icon' />
								<p
									data-qa-marker='broadway-booking-details-pax-value'
									className='block'
								>
									{Object.values(selectionMap)?.some(
										paxNum => Number(paxNum) > 0,
									) &&
										`${numPax} 
									${numPax === 1 ? strings.TICKET : strings.TICKETS}`}
								</p>
							</BookingIconTextWrapper>
						</BookingDetails>
						<TicketWrapper data-qa-marker='broadway-ticket-wrapper'>
							<TicketHeader data-qa-marker='broadway-ticket-header'>
								<div
									data-qa-marker='broadway-ticket-section-label'
									className='section-label'
								>
									{strings.SECTION}
								</div>
								<div
									data-qa-marker='broadway-ticket-section-name'
									className='section-name'
								>
									{mapBroadwayInboundSectionToDisplayName(
										sectionName,
									)}
								</div>
							</TicketHeader>
							<TicketBody
								$sectionColor={mapBroadwayInboundSectionColors(
									sectionName,
								)}
							>
								<div
									data-qa-marker='broadway-ticket-seats-container'
									className='seats-container'
								>
									<div
										data-qa-marker='broadway-ticket-seat-color'
										className='seat-color'
									/>
									<div
										data-qa-marker='broadway-ticket-seat-numbers'
										className='seat-numbers'
									>
										{selectedSeatsInfo}
									</div>
								</div>
								<div
									data-qa-marker='broadway-ticket-seat-numbers-label'
									className='seat-numbers-label'
								>
									{numPax === 1
										? strings.SELECTION_LABEL_SINGULAR
										: strings.SELECTION_LABEL}
								</div>
							</TicketBody>
						</TicketWrapper>
						<SeatmapContainer>
							<div
								data-qa-marker='broadway-seatmap-heading'
								className='heading'
							>
								{strings.CLICK_ON_SEATMAP}
							</div>
							<div
								data-qa-marker='broadway-seatmap-svg-container'
								className='svg-container'
								onClick={handleSvgClick}
							>
								<SeatmapExpand />
								<ReservationSeatmap
									key='small-seatmap'
									id={id}
									isDesktop={isDesktop}
									seatsObject={seatsObject}
									disablePan
									disableZoomInteractions
									showZoomControls={false}
									autoZoom
								/>
							</div>
						</SeatmapContainer>
					</BookingDetailsContainer>
				</Conditional>
				<BottomBar>
					<div>
						<BookingTotalPayableWrapper data-qa-marker='broadway-booking-total-payable-wrapper'>
							<span
								data-qa-marker='broadway-booking-total-payable-label'
								className='total-payable'
							>
								{strings.CP_TOTAL_PAYABLE}
							</span>
							<TotalPayableRightSection>
								<span
									data-qa-marker='broadway-booking-total-payable-price'
									className='price'
								>
									{selectedVariantId ? getVariantPrice() : 0}
								</span>
							</TotalPayableRightSection>
						</BookingTotalPayableWrapper>
					</div>
					<div
						data-qa-marker='broadway-button-container'
						className='button-container'
					>
						<Button
							data-qa-marker='broadway-back-button'
							onClick={
								seatmapExpanded
									? handleBackClick
									: handleCancelClick
							}
							size='large'
							color='purps'
							variant='tertiary'
							text={
								seatmapExpanded
									? capitalizeOnlyFirstLetter(
											strings.CMN_BACK.toLowerCase(),
									  )
									: strings.BROADWAY_SELECT.BUTTON_CANCEL
							}
						/>
						<Button
							data-qa-marker='broadway-confirm-button'
							size='large'
							color='purps'
							variant='primary'
							text={strings.BROADWAY_SELECT.BUTTON_CONFIRM}
							onClick={handleConfirmClick}
						/>
					</div>
				</BottomBar>
			</PageWrapper>
			<Conditional if={displayModal === 'release'}>
				<ReleaseSwipeSheet
					handleSeatsRelease={handleSeatsRelease}
					toggleModal={toggleModal}
					expiryTime={expiryTime}
				/>
			</Conditional>
			<Conditional if={displayModal === 'timeout' || !savedSessions}>
				<TimeOutSwipeSheet handleClick={onHandleTimeoutClick} />
			</Conditional>
		</>
	);
};

export default ReservationDetailsPage;
