import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfGrandPrixProduct,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import TourSlotsListBase from '../common/tourSlotsList';

import TourSlotsComponent from './tourSlotsComponent';

const TourSlotsListWrapper = styled.div<{
	$isArabianGrandPrixProduct: boolean;
}>`
	padding: 0 2.4rem;

	.tour-slots-wrapper {
		border: 1px solid ${colors.GREY_DS.G6};
		border-radius: 0.6rem;
		margin-bottom: 1.2rem;
		${({ $isArabianGrandPrixProduct }) =>
			$isArabianGrandPrixProduct &&
			css`
				margin: 0 2rem 1.2rem;
			`};

		&.highlighted {
			background-color: ${colors.PURPS_LEVEL[10]};

			.tour-name span,
			.time-slot-original-price,
			.time-slot-price,
			.time-slot-discount span {
				color: ${colors.PURPS} !important;
			}

			.time-slot-discount span {
				background: ${colors.WHITE};
			}

			.button-wrapper i {
				border-color: ${colors.PURPS} !important;
			}
		}

		&.unavailable {
			opacity: 1 !important;

			.tour-name span,
			.time-slot-original-price,
			.time-slot-price,
			.time-slot-discount span {
				color: ${colors.GREY_DS.G4a} !important;
			}

			.time-slot-discount,
			.button-wrapper {
				display: none;
			}
		}
	}

	.tour-name span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	.tour-description span,
	.tour-schedule-info span {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	}

	.time-slot-prices {
		display: flex;

		.time-slot-original-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY_DS.G4};
			margin-right: 0.5rem;
			margin-top: 0.4rem;
			text-decoration: line-through;
		}
	}

	.time-slot-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}

	.time-slot-discount {
		display: flex;
		justify-content: end;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
			color: ${colors.GREEN_3};
			padding: 0.2rem 0.4rem;
			margin-top: 0.4rem;
			background-color: ${colors.SOOTHING_GREEN};
		}
	}
`;

const StyledNextBtnBottomBar = styled.div`
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	width: 100%;
	padding: 1.4rem 2.4rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	z-index: 99;
`;

const StyledNextBtn = styled.button`
	width: 100%;
	border-radius: 8px;
	padding: 1rem 1.6rem;
	background-color: ${COLORS.BRAND_COLORS.PURPS};
	color: ${COLORS.BRAND_COLORS.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
`;

class TourSlotsList extends TourSlotsListBase {
	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		date: PropTypes.string,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		filteredTime: PropTypes.string,
		onSlotChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		onTourHover: PropTypes.func,
		showScheduleInfo: PropTypes.bool.isRequired,
		seatSelection: PropTypes.bool.isRequired,
	};

	constructor(props: any) {
		super(props);
		(this as any).ismounted = true;
		(this as any).slotRefs = [];
	}

	componentDidMount() {
		(this as any).ismounted = true;
		(this as any).slotRefs = [];
		super.componentDidMount();

		this.scrollToSlot(0);
	}

	componentDidUpdate(prevProps: any) {
		if (prevProps.highlightedTourId !== this.props.highlightedTourId) {
			const highlightedSlot = (this as any).sortedTourSlotsProps.find(
				(props: any) => props.isHighlighted,
			);
			(this as any).highlightedSlot = highlightedSlot;
			const index = (this as any).sortedTourSlotsProps.indexOf(
				highlightedSlot,
			);
			this.scrollToSlot(index);

			// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
			const { id, pricing, mbName } = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]:
					highlightedSlot.tour.variantName,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]:
					this.getPriceAnalytics(highlightedSlot),
			});
		}
	}

	componentWillUnmount() {
		(this as any).ismounted = false;
	}

	isFixedStart(highlightedSlot: any) {
		const { inventoryType } = highlightedSlot.tour;
		return (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
		);
	}

	getPriceAnalytics = (highlightedSlot: any) => {
		const { timeSlots, filteredTime, showTour } = highlightedSlot;
		const filteredTimeSlots = timeSlots.filter(
			(slot: any) => slot?.time === filteredTime,
		);
		if (!this.isFixedStart(highlightedSlot)) {
			return timeSlots?.[0]?.priceTag?.price;
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return filteredTimeSlots?.[0]?.priceTag?.price;
		}
	};

	scrollToSlot = (scrollToSlot: any) => {
		const slotRef = (this as any).slotRefs[scrollToSlot];
		const scrollDiff = this.getScrollDiffFor(slotRef);

		const slotBoundingRect = slotRef?.wrapper.getBoundingClientRect();

		/*
		 * ℹ Element.scrollIntoView() does not have full support on iOS, using window.scrollTo/By
		 * see - https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
		 */

		// ℹ When slot is behind the seatmap
		if (scrollDiff <= 0) {
			window.scrollTo({
				top: scrollDiff + scrollY,
				behavior: 'smooth',
			});
		}
		// ℹ When slot is out of bottom viewport
		if (slotBoundingRect?.bottom > window.innerHeight) {
			window.scrollBy(0, slotBoundingRect.bottom - window.innerHeight);
		}
	};

	/**
	 * Calculates the amount to scroll to get this slot on the top
	 * @param slotRef the ref of TourSlotComponent
	 * @returns {number} the amount to scroll to align this slot to the top of the list
	 */
	getScrollDiffFor = (slotRef: any) => {
		if ((this as any).ismounted && slotRef) {
			const seatingSection = document.getElementsByClassName(
				'seat-time-selector-wrapper',
			)[0];
			const headerNode = document.getElementsByClassName(
				'custom-header-container booking-flow-header',
			)[0];
			const boundingRect = slotRef.wrapper.getBoundingClientRect();

			return (
				boundingRect.top -
				(seatingSection && headerNode
					? (seatingSection as any).offsetHeight +
					  (headerNode as any).offsetHeight
					: 0)
			);
		}
		return 0;
	};

	isTourAvailableAtFilteredTime(tourDetails: any) {
		const { filteredTime, timeSlots } = tourDetails;
		if (filteredTime) {
			// Not showing flexi if start time not selected
			return (
				timeSlots.filter(
					(timeSlot: any) => timeSlot?.time === filteredTime,
				).length > 0
			);
		}
		return timeSlots.length > 0;
	}

	onNextBtnClick = () => {
		// @ts-expect-error TS(2339): Property 'onSlotChange' does not exist on type 'Re... Remove this comment to see the full error message
		const { filteredTime, onSlotChange } = this.props;
		const { tour } = (this as any).highlightedSlot;
		const { id: tourId, variantId } = tour;
		onSlotChange({ filteredTime, tourId, variantId });
	};

	getTourSlotsComponents() {
		return (this as any).sortedTourSlotsProps.map(
			(tourSlotsProps: any, index: any) => {
				const {
					// @ts-expect-error
					id,
					// @ts-expect-error
					onStageChange,
					// @ts-expect-error
					seatSelection,
					onTourHover,
					pricing,
				} = this.props;
				const { tour } = tourSlotsProps;
				const isAvailable =
					this.isTourAvailableAtFilteredTime(tourSlotsProps);
				return (
					<TourSlotsComponent
						id={id}
						key={index}
						onStageChange={onStageChange}
						ref={(node: any) => {
							if (isAvailable) {
								(this as any).slotRefs[index] = node;
							}
						}}
						seatSelection={seatSelection}
						isAvailable={isAvailable}
						{...tourSlotsProps}
						onTourHighlight={(time: any) => {
							// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
							onTourHover(tour.id, time);
							this.scrollToSlot(index);
						}}
						pricing={pricing}
						showChevron={!checkIfGrandPrixProduct(id)}
					/>
				);
			},
		);
	}

	render() {
		// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
		const { id } = this.props;

		return (
			<TourSlotsListWrapper
				className={`tour-slots-list-wrapper ${
					(this.props as any).seatSelection ? 'selection' : ''
				}`}
				$isArabianGrandPrixProduct={checkIfGrandPrixProduct(id)}
			>
				{this.getTourSlotsComponents()}
				<Conditional
					if={
						checkIfGrandPrixProduct(id) &&
						!!this.props.highlightedTourId
					}
				>
					<StyledNextBtnBottomBar>
						<StyledNextBtn onClick={this.onNextBtnClick}>
							{strings.NEXT}
						</StyledNextBtn>
					</StyledNextBtnBottomBar>
				</Conditional>
			</TourSlotsListWrapper>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);

	return { mbName: name };
};

export default connect(mapStateToProps, null)(TourSlotsList);
