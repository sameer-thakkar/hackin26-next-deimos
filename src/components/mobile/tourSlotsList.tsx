import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';

import {
	checkIsMicroband,
	trackBookingFlowCTAClick,
	trackEvent,
} from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getDomainConfig, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	HIDE_UNAVAILABLE_SECTIONS_FOR_SVG_TGIDS,
	INVENTORY_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import TourSlotsListBase from '../common/tourSlotsList';

import TourSlotsComponent from './tourSlotsComponent';

const TourSlotsListWrapper = styled.div<{ nextCTAVisible?: boolean }>`
	padding: 0 1.5rem;
	margin-bottom: ${({ nextCTAVisible }) => nextCTAVisible && '5rem'};

	.tour-slots-wrapper {
		border: 1px solid ${colors.GREY_DS.G6};
		border-radius: 0.375rem;
		margin-bottom: 0.75rem;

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

		&.tour-slots-wrapper.unavailable {
			opacity: 1;
			align-items: start;

			.tour-name span,
			.time-slot-original-price,
			.time-slot-discount span {
				color: ${colors.GREY_DS.G4a};
			}
			.time-slot-price {
				color: ${colors.GREY_DS.G3};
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
			margin-right: 0.3125rem;
			margin-top: 0.25rem;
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
			padding: 0.125rem 0.25rem;
			margin-top: 0.25rem;
			background-color: ${colors.SOOTHING_GREEN};
		}
	}
`;

const StyledNextBtnBottomBar = styled.div<{ $isVisible: boolean }>`
	position: fixed;
	bottom: -200px;
	left: 0;
	right: 0;
	width: 100%;
	padding: 0.875rem 1.5rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	z-index: 0;
	opacity: 0;
	transition: bottom 0.3s cubic-bezier(0.7, 0, 0.3, 1);

	${({ $isVisible }) => $isVisible && 'bottom: 0; opacity: 1; z-index: 99'}
`;

class TourSlotsList extends TourSlotsListBase {
	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		product: PropTypes.object,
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
			if (highlightedSlot) {
				(this as any).highlightedSlot = highlightedSlot;
				const index = (this as any).sortedTourSlotsProps.indexOf(
					highlightedSlot,
				);
				this.scrollToSlot(index);

				// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
				const { id, product, mbName } = this.props;
				trackEvent({
					eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]:
						getAnalyticsFlowType(product),
					[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
					[ANALYTICS_PROPERTIES.SEAT.SECTION]:
						highlightedSlot.tour.variantName,
					[ANALYTICS_PROPERTIES.SEAT.PRICE]:
						this.getPriceAnalytics(highlightedSlot),
				});
			}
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
		if (!this.props.highlightedTourId) {
			return;
		}

		const { filteredTime, onSlotChange, id } = this.props as any;
		const { tour } = (this as any).highlightedSlot;
		const { id: tourId, variantId } = tour;
		trackBookingFlowCTAClick({
			drawerType: 'Seat Selection',
			'CTA Type': 'Next',
			tgid: id,
		});

		onSlotChange({ filteredTime, tourId, variantId });
	};

	getTourSlotsComponents() {
		return (this as any).sortedTourSlotsProps
			.filter((tourSlotsProps: any) =>
				HIDE_UNAVAILABLE_SECTIONS_FOR_SVG_TGIDS.includes(
					Number((this as any).props.id),
				)
					? this.isTourAvailableAtFilteredTime(tourSlotsProps)
					: true,
			)
			.map((tourSlotsProps: any, index: any) => {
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
							onTourHover?.(tour.id, time);
							this.scrollToSlot(index);
						}}
						pricing={pricing}
					/>
				);
			});
	}

	render() {
		return (
			<TourSlotsListWrapper
				className={`tour-slots-list-wrapper ${
					(this.props as any).seatSelection ? 'selection' : ''
				}`}
				nextCTAVisible={!!this.props.highlightedTourId}
			>
				{this.getTourSlotsComponents()}
				<StyledNextBtnBottomBar
					$isVisible={!!this.props.highlightedTourId}
				>
					<Button
						as={'button'}
						aria-label={strings.NEXT}
						primaryText={strings.NEXT}
						onClick={this.onNextBtnClick}
						data-qa-marker='tour-slots-list-next-button'
						data-qa-id='tour-slots-list-next-button'
					/>
				</StyledNextBtnBottomBar>
			</TourSlotsListWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { name } = getDomainConfig(state);

	return {
		mbName: name,
		product: getProduct(state, ownProps.id),
	};
};

export default connect(mapStateToProps, null)(TourSlotsList);
