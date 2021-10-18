import React from 'react';
import PropTypes from 'prop-types';
import smoothScroll from 'smoothscroll';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import TourSlotsComponent from './tourSlotsComponent';
import TourSlotsListBase from '../common/tourSlotsList';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const PAGE_TRANSITION = 400;

const TourSlotsListWrapper = styled.div`
	padding: 0 2.4rem;

	.tour-slots-wrapper {
		border: 1px solid ${colors.GREY_DS.G6};
		border-radius: 0.6rem;
		margin-bottom: 1.1rem;

		&.highlighted {
			background-color: ${colors.PURPS_LEVEL_10};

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

export default class TourSlotsList extends TourSlotsListBase {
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

	constructor(props) {
		super(props);
		this.ismounted = true;
		this.slotRefs = [];
	}

	componentDidMount() {
		this.ismounted = true;
		this.slotRefs = [];
		super.componentDidMount();

		this.scrollToSlot(0);
	}

	componentDidUpdate(prevProps) {
		if (prevProps.clickedTourId !== this.props.clickedTourId) {
			const highlightedSlot = this.sortedTourSlotsProps.find(
				props => props.isHighlighted,
			);
			const index = this.sortedTourSlotsProps.indexOf(highlightedSlot);
			this.scrollToSlot(index);
		}
	}

	componentWillUnmount() {
		this.ismounted = false;
	}

	scrollToSlot = scrollToSlot => {
		const slotRef = this.slotRefs[scrollToSlot];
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
	getScrollDiffFor = slotRef => {
		if (this.ismounted && slotRef) {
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
					? seatingSection.offsetHeight + headerNode.offsetHeight
					: 0)
			);
		}
		return 0;
	};

	isTourAvailableAtFilteredTime(tourDetails) {
		const { filteredTime, timeSlots } = tourDetails;
		if (filteredTime) {
			// return timeSlots.filter(timeSlot => !this.isFixedStart() || timeSlot.get('time') === filteredTime).size;
			// Not showing flexi if start time not selected
			return (
				timeSlots.filter(
					timeSlot => timeSlot.get('time') === filteredTime,
				).size > 0
			);
		}
		return timeSlots.size > 0;
	}

	getTourSlotsComponents() {
		return this.sortedTourSlotsProps.map((tourSlotsProps, index) => {
			const {
				id,
				onStageChange,
				seatSelection,
				onTourHover,
			} = this.props;
			const { tour } = tourSlotsProps;
			const isAvailable = this.isTourAvailableAtFilteredTime(
				tourSlotsProps,
			);

			return (
				<TourSlotsComponent
					id={id}
					key={index}
					onStageChange={onStageChange}
					ref={node => {
						if (isAvailable) {
							this.slotRefs[index] = node;
						}
					}}
					seatSelection={seatSelection}
					isAvailable={isAvailable}
					{...tourSlotsProps}
					onTourHighlight={time => {
						onTourHover(tour.get('id'), time);
						this.scrollToSlot(index);
					}}
				/>
			);
		});
	}

	render() {
		return (
			<TourSlotsListWrapper
				className={`tour-slots-list-wrapper ${
					this.props.seatSelection ? 'selection' : ''
				}`}
			>
				{this.getTourSlotsComponents()}
			</TourSlotsListWrapper>
		);
	}
}
