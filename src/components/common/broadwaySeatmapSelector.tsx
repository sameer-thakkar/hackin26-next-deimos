import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer/src/constants/colors';

import Conditional from 'Components/common/conditional';

import {
	getSortedTourSlotsProps,
	isBroadwaySectionSoldOut,
	isTourAvailableAtFilteredTime,
} from 'Utils/bookingFlowUtils';
import { isFixedStart } from 'Utils/bookingUtils';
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

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SlotsWrapper = styled.div`
	width: 100%;
`;

const TourSlotsWrapper = styled.div<{
	$isHighlighted?: boolean;
	isSoldOut?: boolean;
}>`
	border: 0.0625rem solid ${colors.GREY.E2};
	border-radius: 0.375rem;
	cursor: pointer;
	width: 100%;
	margin-bottom: 0.75rem;
	padding: 1rem 1.25rem;
	display: flex;
	justify-content: space-between;
	${({ $isHighlighted }) =>
		$isHighlighted &&
		`
		border-color:${colors.PURPS_LEVEL[10]};
		background-color:${colors.PURPS_LEVEL[10]}
		`}
	${({ isSoldOut }) =>
		isSoldOut &&
		`
			cursor: default;
			pointer-events:none;
			background-color: ${COLORS.GRAY.G7}
		`};
	.tour-description-wrapper {
		max-width: 50%;
		user-select: none;
	}
	.tour-timeslots-wrapper {
		color: ${COLORS.GRAY.G3};
		user-select: none;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		}
	}
	@media (max-width: 768px) {
		padding: 0.75rem;
		margin-bottom: 0.75rem;
	}
`;

const MainContentStyling = styled.span<{
	$isHighlighted?: boolean;
}>`
	color: ${({ $isHighlighted }) =>
		$isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	display: inline-block !important;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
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
	const [highlightedTourId, setHighlightedTourId] = useState(
		selectedTourId ?? 0,
	);
	const svgContainer = useRef<HTMLDivElement>(null);

	useEffect(() => {
		selectedTourId ? variantSelected(true) : variantSelected(false);
	}, [selectedTourId]);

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
	}, [selectedTourId]);
	return (
		<>
			<SlotsWrapper>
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
							<TourSlotsWrapper
								isSoldOut={isSoldOut}
								$isHighlighted={isHighlighted && !isSoldOut}
								key={index}
								onClick={() => slotClickHandler(tour)}
							>
								<div className='tour-description-wrapper'>
									<div className='tour-name'>
										<MainContentStyling
											className='block'
											$isHighlighted={
												isHighlighted && !isSoldOut
											}
										>
											{variantName}
										</MainContentStyling>
									</div>
								</div>
								<div className='tour-timeslots-wrapper'>
									{isSoldOut
										? strings.BROADWAY_SELECT
												.SLOT_UNAVAILABLE
										: getTimeSlotList(
												timeSlots,
												filteredTime,
												showTour,
												tour,
												isHighlighted,
										  )}
								</div>
							</TourSlotsWrapper>
						);
				})}
			</SlotsWrapper>

			<Conditional if={seatingChartUpload && seatSVG}>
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
