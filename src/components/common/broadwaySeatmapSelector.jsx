import React from 'react';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

/* Utils */
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { isFixedStart } from 'Utils/bookingUtils';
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
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

/* Constants */
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Components */
import Conditional from 'Components/common/conditional';

const SlotsWrapper = styled.div`
	width: 100%;
`;

const TourSlotsWrapper = styled.div`
	border: 1px solid ${colors.GREY.E2};
	border-radius: 6px;
	cursor: pointer;
	width: 100%;
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-top': isDesktop ? 16 : 12,
				'padding-bottom': isDesktop ? 16 : 12,
				'padding-left': isDesktop ? 20 : 12,
				'padding-right': isDesktop ? 20 : 12,
				'margin-bottom': isDesktop ? 16 : 12,
			},
			isDesktop,
		)}
	display: flex;
	justify-content: space-between;
	${props =>
		props.isHighlighted
			? `
			border-color:${colors.PURPS_LEVEL[10]};
			background-color:${colors.PURPS_LEVEL[10]}`
			: ''}
	${props => (!props.isAvailable ? `pointer-events:none;` : '')};
	.tour-description-wrapper {
		max-width: 50%;
	}
`;

const MainContentStyling = styled.span`
	color: ${({ isHighlighted }) =>
		isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	display: inline-block !important;
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;
const OriginalPriceTag = styled.span`
	display: inline-block !important;
	text-decoration: line-through !important;
	color: ${({ isHighlighted }) =>
		isHighlighted ? colors.PURPS : colors.GREY_DS.G4};
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
`;

const TimeSlotDiscount = styled.span`
	display: flex !important;
	justify-content: end;
	span {
		${({ isHighlighted }) =>
			isHighlighted
				? `background-color: ${colors.WHITE};color: ${colors.PURPS};`
				: `background-color: ${colors.SOOTHING_GREEN};color: ${colors.GREEN_3};`}
		border-radius: 0.2rem;
		${({ isDesktop }) =>
			getRemValuesForStyling(
				{
					'padding-left': 4,
					'padding-right': 4,
					'padding-top': 2,
					'padding-bottom': 2,
					'margin-top': 5,
				},
				isDesktop,
			)}
		display: inline-block !important;
		${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
	}
`;

const DiscountedPrice = styled.span`
	display: inline-block !important;
	margin-left: 0.4rem;
	color: ${({ isHighlighted }) =>
		isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	${({ isDesktop }) => {
		return isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY);
	}};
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
	const { seatingChartUpload, variants } = pricing;
	const [highlightedTourId, setHighlightedTourId] = React.useState(
		selectedTourId ?? 0,
	);
	const svgContainer = React.useRef();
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

	const getTimeSlotPriceTag = (timeSlot, isHighlighted) => (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				<Conditional if={hasDiscount(timeSlot)}>
					<OriginalPriceTag
						className='block'
						isDesktop={isDesktop}
						isHighlighted={isHighlighted}
					>
						{formatOriginalPrice(timeSlot)}
					</OriginalPriceTag>
				</Conditional>
				<DiscountedPrice
					className='block'
					isHighlighted={isHighlighted}
					isDesktop={isDesktop}
				>
					{formatTimeSlotPrice(timeSlot)}
				</DiscountedPrice>
			</div>
			<Conditional if={hasDiscount(timeSlot)}>
				<TimeSlotDiscount
					isDesktop={isDesktop}
					className={'block'}
					isHighlighted={isHighlighted}
				>
					<span className='block'>
						{`save ${Math.floor(16)}%` + getDiscountText(timeSlot)}
					</span>
				</TimeSlotDiscount>
			</Conditional>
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
					const { variantName, variantId } = tour;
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
			<Conditional if={seatingChartUpload && seatSVG}>
				<SeatingChartWrapper
					dangerouslySetInnerHTML={{
						__html: seatSVG,
					}}
					ref={svgContainer}
				></SeatingChartWrapper>
			</Conditional>
		</>
	);
};

const BroadwaySeatmapSelectorComponent = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BroadwaySeatmapSelector),
	),
);

export default BroadwaySeatmapSelectorComponent;
