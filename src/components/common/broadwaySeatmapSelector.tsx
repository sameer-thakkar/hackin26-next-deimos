import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';

import {
	getSortedTourSlotsProps,
	isTourAvailableAtFilteredTime,
} from 'Utils/bookingFlowUtils';
import { isFixedStart } from 'Utils/bookingUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	hasDiscount,
} from 'Utils/timeSlotUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SlotsWrapper = styled.div`
	width: 100%;
`;

const TourSlotsWrapper = styled.div<{ isDesktop?: boolean }>`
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
		(props as any).isHighlighted
			? `
			border-color:${colors.PURPS_LEVEL[10]};
			background-color:${colors.PURPS_LEVEL[10]}`
			: ''}
	${props => (!(props as any).isAvailable ? `pointer-events:none;` : '')};
	.tour-description-wrapper {
		max-width: 50%;
	}
`;

const MainContentStyling = styled.span<{
	isHighlighted?: boolean;
	isDesktop?: boolean;
}>`
	color: ${({ isHighlighted }) =>
		isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	display: inline-block !important;
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;
const OriginalPriceTag = styled.span<{
	isHighlighted?: boolean;
	isDesktop?: boolean;
}>`
	display: inline-block !important;
	text-decoration: line-through !important;
	color: ${({ isHighlighted }) =>
		isHighlighted ? colors.PURPS : colors.GREY_DS.G4};
	${({ isDesktop }) =>
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
`;

const TimeSlotDiscount = styled.span<{
	isHighlighted?: boolean;
	isDesktop?: boolean;
}>`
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

const DiscountedPrice = styled.span<{
	isHighlighted?: boolean;
	isDesktop?: boolean;
}>`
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
	width: 80%;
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
}: any) => {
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

	const getTimeSlotPriceTag = (timeSlot: any, isHighlighted: any) => (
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
		timeSlots: any,
		filteredTime: any,
		showTour: any,
		tour: any,
		isHighlighted: any,
		isDesktop: any,
	) => {
		const filteredTimeSlots = timeSlots.filter(
			(slot: any) => slot?.time === filteredTime,
		);
		if (!isFixedStart(tour)) {
			return getTimeSlotPriceTag(
				timeSlots?.[0],
				isHighlighted,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 3.
				isDesktop,
			);
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return getTimeSlotPriceTag(
				filteredTimeSlots?.[0],
				isHighlighted,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 3.
				isDesktop,
			);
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
	React.useEffect(() => {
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
					const { variantName, variantId } = tour;
					const isAvailable =
						isTourAvailableAtFilteredTime(tourSlotsProps);
					if (hideUnavailableVariants && !isAvailable) return null;

					if (isAvailable)
						return (
							<TourSlotsWrapper
								// @ts-expect-error TS(2769): No overload matches this call.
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
									{/* @ts-expect-error TS(2554): Expected 6 arguments, but got 5. */}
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
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={svgContainer}
				></SeatingChartWrapper>
			</Conditional>
		</>
	);
};

const BroadwaySeatmapSelectorComponent = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BroadwaySeatmapSelector),
	),
);

export default BroadwaySeatmapSelectorComponent;
