import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { ReservationSeatmap } from 'Containers/common/reservationSeatmap';
import { TReservationModalProps } from 'Containers/desktop/lofiReservationConfirmationModal/interface';
import {
	BackgroundOverlay,
	BookingDetail,
	BookingDetailsContainer,
	BookingDetailsHeading,
	BookingIconTextWrapper,
	BookingTotalPayableWrapper,
	ModalTransitionState,
	ModalWrapper,
	SvgContainer,
	TicketBody,
	TicketHeader,
	TicketWrapper,
} from 'Containers/desktop/lofiReservationConfirmationModal/styles';

import { ExtraChargesPriceBreakup } from 'Components/common/extraChargesPriceBreakup';
import Timer from 'Components/common/timer';

import { CalendarIcon, ClockIcon, UserIcon } from 'Assets/svg/bookingPage';

import {
	getDefaultPaxType,
	mapBroadwayInboundSectionColors,
	mapBroadwayInboundSectionName,
	mapBroadwayInboundSectionToDisplayName,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { BROADWAY_TIMER_DEFAULT } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ReservationModal = ({
	showTransitionState,
	closeOverlay,
	ctaContent,
	seatNumbers,
	onTimeOver,
	expiryTime,
	id,
	seatsObject,
	isDesktop,
}: TReservationModalProps) => {
	const { product, booking, pricing } = useSelector(state => ({
		product: getProduct(state, id),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
	}));
	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const { name: productName } = product;
	const { inventoryMapByDateTime, currency } = pricing;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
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
		return `${currency.localSymbol}${(numPax * price).toFixed(2)}`;
	};
	const sectionName = mapBroadwayInboundSectionName(seatsObject[0].section);
	const modalRef = useRef<HTMLDivElement | null>(null);

	const [transitioning, toggleTransition] = useState(
		showTransitionState.current,
	);
	const [isPanning, setIsPanning] = useState(false);

	const onCloseOverlay = (e: any) => {
		if (
			isPanning ||
			(modalRef.current && modalRef.current.contains(e.target))
		)
			return;
		closeOverlay();
	};

	if (transitioning)
		return (
			<BackgroundOverlay
				onClick={onCloseOverlay}
				onAnimationEnd={() => {
					toggleTransition(false);
					showTransitionState.current = false;
				}}
			>
				<ModalTransitionState ref={modalRef} />
			</BackgroundOverlay>
		);

	return (
		<BackgroundOverlay onClick={onCloseOverlay}>
			<ModalWrapper
				ref={modalRef}
				$animateContent={showTransitionState.current}
			>
				<SvgContainer>
					<ReservationSeatmap
						id={id}
						isDesktop={isDesktop}
						seatsObject={seatsObject}
						setIsPanning={setIsPanning}
						showMinimap
					/>
				</SvgContainer>
				<BookingDetailsContainer>
					<Timer
						//@ts-expect-error
						duration={BROADWAY_TIMER_DEFAULT}
						text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
						onTimeOver={onTimeOver}
						expiryTime={expiryTime}
						isDesktop
						isModal
					/>
					<BookingDetailsHeading>{productName}</BookingDetailsHeading>
					<BookingDetail>
						<BookingIconTextWrapper>
							<CalendarIcon />
							<p className='block'>
								{getSelectSlotDateTimeString(
									booking,
									pricing,
									'EN',
									false,
								)}
							</p>
						</BookingIconTextWrapper>
					</BookingDetail>
					<BookingDetail>
						<BookingIconTextWrapper>
							<ClockIcon />
							<p className='block'>
								{getHumanReadableTime(selectedTime)}
							</p>
						</BookingIconTextWrapper>
					</BookingDetail>
					<BookingDetail>
						<BookingIconTextWrapper>
							<UserIcon />
							<p className='block'>
								{Object.values(selectionMap)?.some(
									paxNum => Number(paxNum) > 0,
								) &&
									`${numPax} 
								${numPax === 1 ? strings.TICKET : strings.TICKETS}`}
							</p>
						</BookingIconTextWrapper>
					</BookingDetail>
					<TicketWrapper>
						<TicketHeader>
							<div className='section-label'>
								{strings.SECTION}
							</div>
							<div className='section-name'>
								{sectionName &&
									mapBroadwayInboundSectionToDisplayName(
										sectionName,
									)}
							</div>
						</TicketHeader>
						<TicketBody
							$sectionColor={mapBroadwayInboundSectionColors(
								sectionName,
							)}
						>
							<div className='seats-container'>
								<div className='seat-color' />
								<div className='seat-numbers'>
									{seatNumbers}
								</div>
							</div>
							<div className='seat-numbers-label'>
								{numPax === 1
									? strings.SELECTION_LABEL_SINGULAR
									: strings.SELECTION_LABEL}
							</div>
						</TicketBody>
					</TicketWrapper>
					<ExtraChargesPriceBreakup
						pricing={pricing}
						booking={booking}
						product={product}
						seatNumbers={seatNumbers}
						isDesktop={isDesktop}
					/>
					<BookingTotalPayableWrapper>
						<span className='total-payable'>
							{strings.CP_TOTAL_PAYABLE}
						</span>
						<span className='price'>
							{selectedVariantId ? getVariantPrice() : 0}
						</span>
					</BookingTotalPayableWrapper>
					{ctaContent}
				</BookingDetailsContainer>
			</ModalWrapper>
		</BackgroundOverlay>
	);
};

export default ReservationModal;
