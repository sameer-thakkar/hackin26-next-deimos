import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import {
	getSortedTourSlotsProps,
	isBroadwaySectionSoldOut,
	isTourAvailableAtFilteredTime,
} from 'Utils/bookingFlowUtils';
import { isFixedStart } from 'Utils/bookingUtils';
import PlatformUtils from 'Utils/platformUtils';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { getBooking, getPricing, getSeatSvg } from 'Utils/stateUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	hasDiscount,
} from 'Utils/timeSlotUtils';

import {
	setBookingPeople,
	setBookingSlot,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BROADWAY_ACCORDION } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import BroadwaySvg from './broadway/broadwaySvg';
import TourItem from './broadway/tourItem';

const SlotsWrapper = styled.div<{
	$isExperiment?: boolean;
	$isDesktop?: boolean;
}>`
	width: 100%;
	${({ $isExperiment, $isDesktop }) =>
		$isExperiment && $isDesktop && 'min-height: 30rem;'}
	${({ $isExperiment, $isDesktop }) =>
		$isExperiment && !$isDesktop && 'padding: 1rem 1.5rem 1.5rem 1.5rem;'}
`;

const OriginalPriceTag = styled.span<{
	$isHighlighted?: boolean;
}>`
	display: inline-block !important;
	text-decoration: line-through !important;
	color: ${({ $isHighlighted }) =>
		$isHighlighted ? colors.PURPS : colors.GREY_DS.G4};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
`;

const TimeSlotDiscount = styled.span<{
	$isHighlighted?: boolean;
}>`
	display: flex !important;
	justify-content: end;
	span {
		${({ $isHighlighted }) =>
			$isHighlighted
				? `
					background-color: ${colors.WHITE};
					color: ${colors.PURPS};
				`
				: `
					background-color: ${colors.SOOTHING_GREEN};
					color: ${colors.GREEN_3};
				`}
		border-radius: 0.125rem;
		padding: 0.125rem 0.25rem;
		display: inline-block !important;
		${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
	}
`;

const DiscountedPrice = styled.span<{
	$isHighlighted?: boolean;
}>`
	display: inline-block !important;
	margin-left: 0.25rem;
	color: ${({ $isHighlighted }) =>
		$isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
`;

const SeatingChartWrapper = styled.div`
	width: 80%;
	margin: 0 auto;
`;

const getTimeSlotPriceTag = (timeSlot: any, isHighlighted: any) => {
	const discountString =
		strings.formatString(strings.SAVE_PERCENT, 16) +
		getDiscountText(timeSlot);
	return (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				<Conditional if={hasDiscount(timeSlot)}>
					<OriginalPriceTag
						className='block'
						$isHighlighted={isHighlighted}
					>
						{formatOriginalPrice(timeSlot)}
					</OriginalPriceTag>
				</Conditional>
				<DiscountedPrice
					className='block'
					$isHighlighted={isHighlighted}
				>
					{formatTimeSlotPrice(timeSlot)}
				</DiscountedPrice>
			</div>

			<Conditional if={hasDiscount(timeSlot)}>
				<TimeSlotDiscount
					className='block'
					$isHighlighted={isHighlighted}
				>
					<span className='block'>{discountString}</span>
				</TimeSlotDiscount>
			</Conditional>
		</div>
	);
};

export const BroadwaySeatmapSelector = ({
	id,
	availableSeatsMap,
	variantSelected,
	hideUnavailableVariants,
	isExperiment,
	highlightedTourId,
	setHighlightedTourId,
	hoveredTour,
	setHoveredTour,
	svgData,
	activeAccordion,
}: any) => {
	const dispatch = useDispatch();
	const { booking, pricing, seatSVG } = useSelector(state => ({
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		seatSVG: getSeatSvg(state, id),
	}));

	const onSlotChange = ({
		id,
		pricing,
		time,
		tourId,
	}: {
		id: string;
		pricing: any;
		time: string;
		tourId: string;
	}) => {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	};
	const onTourChange = ({
		id,
		tourId,
		defaultSelection,
	}: {
		id: string;
		defaultSelection: boolean;
		tourId: string;
	}) => {
		dispatch(
			setBookingTourId({ id, tourId: Number(tourId), defaultSelection }),
		);
	};
	const onVariantChange = ({
		id,
		variantId,
		defaultSelection,
	}: {
		id: string;
		defaultSelection: boolean;
		variantId: string;
	}) => {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	};
	const onPeopleChange = ({ id, pricing, people }: any) => {
		dispatch(setBookingPeople({ id, pricing, people }));
	};

	const {
		selectedTourId,
		selectionMap,
		groupSize,
		selectedDate,
		selectedTime,
	} = booking;
	const { seatingChartUpload } = pricing;

	const svgContainer = useRef<HTMLDivElement>(null);

	useEffect(() => {
		selectedTourId ? variantSelected(true) : variantSelected(false);
	}, [selectedTourId, variantSelected]);

	const sortedSlotsProps = getSortedTourSlotsProps({
		pricing,
		date: selectedDate,
		onSlotChange,
		filteredTime: selectedTime,
		highlightedTourId: highlightedTourId,
		availableSeatsMap,
	});

	const getTimeSlotList = (
		timeSlots: any,
		filteredTime: any,
		showTour: any,
		tour: any,
		isHighlighted: any,
	) => {
		const filteredTimeSlots = timeSlots.filter(
			(slot: any) => slot?.time === filteredTime,
		);
		if (!isFixedStart(tour)) {
			return getTimeSlotPriceTag(timeSlots?.[0], isHighlighted);
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return getTimeSlotPriceTag(filteredTimeSlots?.[0], isHighlighted);
		}
		return null;
	};

	const slotClickHandler = (tour: any) => {
		const { id: tourId, variantId } = tour;
		const { tours, availabilities } = pricing;

		const inventoriesForDate = filterInventoriesByDate(
			availabilities,
			selectedDate,
		).filter(
			(inventory: any) =>
				inventory.startTime === selectedTime &&
				inventory.tourId === tourId,
		);
		if (tours.length < 1 || inventoriesForDate.length < 1) {
			return;
		}
		setHighlightedTourId(tourId);
		onTourChange({ id, tourId, defaultSelection: false });
		onVariantChange({ id, variantId, defaultSelection: false });
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap, groupSize },
		});
		variantSelected(true);
	};
	useEffect(() => {
		setHighlightedTourId(selectedTourId);
	}, [selectedTourId, setHighlightedTourId]);

	return (
		<>
			<Conditional
				if={
					seatingChartUpload &&
					seatSVG &&
					isExperiment &&
					!PlatformUtils.isDesktop() &&
					activeAccordion.isOpen &&
					activeAccordion.step === BROADWAY_ACCORDION.TOUR
				}
			>
				<BroadwaySvg
					selectedTourDate={selectedDate}
					pricing={pricing}
					setHoveredTour={setHoveredTour}
					selectedTourId={selectedTourId}
					slotClickHandler={slotClickHandler}
					allTours={sortedSlotsProps}
					tgid={id}
					svgData={svgData}
				/>
			</Conditional>
			<SlotsWrapper
				$isExperiment={isExperiment}
				$isDesktop={PlatformUtils.isDesktop()}
			>
				{sortedSlotsProps.map((tourSlotsProps: any, index: any) => {
					const {
						tour,
						isHighlighted,
						timeSlots,
						filteredTime,
						showTour,
					} = tourSlotsProps;
					const { variantName } = tour;
					const isSoldOut =
						typeof window !== 'undefined'
							? Boolean(
									isBroadwaySectionSoldOut({
										tgid: id,
										date: selectedDate,
										time: selectedTime,
										tourId: tour.id,
									}),
							  )
							: false;
					const isAvailable =
						isTourAvailableAtFilteredTime(tourSlotsProps);
					if (hideUnavailableVariants && !isAvailable) return null;

					if (isAvailable)
						return (
							<TourItem
								key={index}
								hoveredTour={hoveredTour}
								isHighlighted={isHighlighted}
								setHoveredTour={setHoveredTour}
								tour={tour}
								isExperiment={isExperiment}
								slotClickHandler={slotClickHandler}
								variantName={variantName}
								getTimeSlotList={getTimeSlotList}
								timeSlots={timeSlots}
								filteredTime={filteredTime}
								showTour={showTour}
								selectedTourId={selectedTourId}
								isSoldOut={isSoldOut}
							/>
						);
				})}
			</SlotsWrapper>

			<Conditional if={seatingChartUpload && seatSVG && !isExperiment}>
				<SeatingChartWrapper
					dangerouslySetInnerHTML={{
						__html: seatSVG,
					}}
					ref={svgContainer}
				/>
			</Conditional>
		</>
	);
};
