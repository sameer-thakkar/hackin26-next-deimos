import React from 'react';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';
import { connect } from 'react-redux';
/* Utils */
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { getScheduleInfoList, isFixedStart } from 'Utils/bookingUtils';

import {
	getSortedTourSlotsProps,
	isTourAvailableAtFilteredTime,
} from 'Utils/bookingFlowUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	hasDiscount,
} from 'Utils/timeSlotUtils';

/* Constants */
import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

const SlotsWrapper = styled.div`
	width: 100%;
	padding: 0 2.8rem 2.8rem 0;
	@media (max-width: 768px) {
		padding-left: 2.8rem;
	}
`;

const TourSlotsWrapper = styled.div`
	border: 1px solid #e2e2e2;
	border-radius: 6px;
	cursor: pointer;
	width: 100%;
	${({ isDesktop }) =>
		isDesktop
			? `
	padding:2.5rem 2rem;
	`
			: `
	padding:1.2rem;
	`}
	margin-bottom: 1rem;
	display: flex;
	justify-content: space-between;
	${props =>
		props.isHighlighted
			? `
			border-color:#F3E9FF;
			background-color:#F3E9FF`
			: ''}
	${props => (!props.isAvailable ? `pointer-events:none;` : '')};
`;

const MainContentStyling = styled.span`
	color: ${props => (props.isHighlighted ? `#8000FF` : `#444444`)};
	display: inline-block !important;
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;
const OriginalPriceTag = styled.span`
	display: inline-block !important;
	text-decoration: line-through !important;
	color: #888888;
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
`;

const TimeSlotDiscount = styled.span`
	display: flex;
	justify-content: end;
	span {
		background-color: #dbfddb;
		border-radius: 0.2rem;
		color: #088943;
		padding: 0.2rem 0.4rem;
		display: inline-block !important;
		${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)}
	}
`;

const DiscountedPrice = styled.span`
	display: inline-block !important;
	margin-left: 0.4rem;
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
`;

const SeatingChartWrapper = styled.div`
	width: 50%;
	margin: 0 auto;
`;

const BroadwaySeatmapSelector = ({
	id,
	booking,
	seatSVG,
	pricing,
	onSlotChange,
	onTourChange,
	onVariantChange,
	onPeopleChange,
	availableSeatsMap,
	variantSelected,
	hideUnavailableVariants,
	isDesktop,
}) => {
	const {
		selectedTourId,
		selectionMap,
		groupSize,
		selectedDate,
		selectedTime,
	} = booking;
	const { seatingChartUpload } = pricing;
	const [highlightedTourId, setHighlightedTourId] = React.useState(
		selectedTourId ?? 0,
	);
	React.useEffect(() => {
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

	const getTimeSlotPriceTag = (timeSlot, isHighlighted, isDesktop) => (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				{hasDiscount(timeSlot) ? (
					<OriginalPriceTag className='block' isDesktop={isDesktop}>
						{formatOriginalPrice(timeSlot)}
					</OriginalPriceTag>
				) : null}
				<DiscountedPrice
					className='block'
					isHighlighted={isHighlighted}
					isDesktop={isDesktop}
				>
					{formatTimeSlotPrice(timeSlot)}
				</DiscountedPrice>
			</div>
			{hasDiscount(timeSlot) && (
				<TimeSlotDiscount isDesktop={isDesktop}>
					<span className='block'>{getDiscountText(timeSlot)}</span>
				</TimeSlotDiscount>
			)}
		</div>
	);
	const getTimeSlotList = (
		timeSlots,
		filteredTime,
		showTour,
		tour,
		isHighlighted,
		isDesktop,
	) => {
		const filteredTimeSlots = timeSlots.filter(
			slot => slot?.time === filteredTime,
		);
		if (!isFixedStart(tour)) {
			return getTimeSlotPriceTag(
				timeSlots?.[0],
				isHighlighted,
				isDesktop,
			);
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return getTimeSlotPriceTag(
				filteredTimeSlots?.[0],
				isHighlighted,
				isDesktop,
			);
		}
		return null;
	};

	const slotClickHandler = tour => {
		const { id: tourId, variantId } = tour;
		const { tours, availabilities } = pricing;

		const inventoriesForDate = filterInventoriesByDate(
			availabilities,
			selectedDate,
		).filter(
			inventory =>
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
	React.useEffect(() => {
		setHighlightedTourId(selectedTourId);
	}, [selectedTourId]);
	return (
		<>
			<SlotsWrapper>
				{sortedSlotsProps.map((tourSlotsProps, index) => {
					const {
						tour,
						isHighlighted,
						timeSlots,
						filteredTime,
						showTour,
					} = tourSlotsProps;
					const { variantName } = tour;
					const isAvailable =
						isTourAvailableAtFilteredTime(tourSlotsProps);
					if (hideUnavailableVariants && !isAvailable) return null;
					if (isAvailable)
						return (
							<TourSlotsWrapper
								isAvailable={isAvailable}
								isHighlighted={isHighlighted}
								key={index}
								onClick={() => slotClickHandler(tour)}
								isDesktop={isDesktop}
							>
								<div className='tour-description-wrapper'>
									<div className='tour-name'>
										<MainContentStyling
											className='block'
											isHighlighted={isHighlighted}
											isDesktop={isDesktop}
										>
											{variantName}
										</MainContentStyling>
									</div>
								</div>
								<div className='tour-timeslots-wrapper'>
									{!isAvailable
										? strings.BROADWAY_SELECT
												.SLOT_UNAVAILABLE
										: null}
									{getTimeSlotList(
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
			<SeatingChartWrapper
				dangerouslySetInnerHTML={{
					__html: seatingChartUpload ? seatSVG : null,
				}}
			></SeatingChartWrapper>
		</>
	);
};

const BroadwaySeatmapSelectorComponent = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BroadwaySeatmapSelector),
	),
);

export default BroadwaySeatmapSelectorComponent;
