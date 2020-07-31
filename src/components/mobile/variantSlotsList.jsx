import React from 'react';
import PropTypes from 'prop-types';
import smoothScroll from 'smoothscroll';
import VariantSlotsComponent from './variantSlotsComponent';
import VariantSlotsListBase from '../common/variantSlotsList';

const PAGE_TRANSITION = 400;

export default class VariantSlotsList extends VariantSlotsListBase {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		filteredTime: PropTypes.string,
		onSlotChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		onVariantHover: PropTypes.func,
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
		if (this.props.seatSelection) {
			this.attachListeners();
			setTimeout(this.onScrollChanged, PAGE_TRANSITION);
		}
		this.scrollToSlot(800, 0);
	}

	componentDidUpdate(prevProps) {
		if (prevProps.clickedTourId !== this.props.clickedTourId) {
			const highlightedSlot = this.sortedVariantSlotsProps.find(
				props => props.isHighlighted,
			);
			const index = this.sortedVariantSlotsProps.indexOf(highlightedSlot);
			this.scrollToSlot(500, index);
		}
	}

	componentWillUnmount() {
		this.ismounted = false;
		this.removeListeners();
	}

	attachListeners = () => {
		document.addEventListener('scroll', this.onScrollChanged);
	};

	removeListeners = () => {
		document.removeEventListener('scroll', this.onScrollChanged);
	};

	scrollDuration = 800;

	onScrollChanged = () => {
		const { onVariantHover, filteredTime } = this.props;
		const isTopVisible = slotRef => this.getScrollDiffFor(slotRef) >= 0;
		let topSlot = null;
		const wrappers = this.slotRefs;
		for (let i = 0; i < wrappers.length; i++) {
			const wrapper = wrappers[i];
			if (isTopVisible(wrapper)) {
				topSlot = i;
				break;
			}
		}
		if (topSlot != null) {
			onVariantHover(
				this.sortedVariantSlotsProps.get(topSlot).tour.get('id'),
				filteredTime,
			);
		} else {
			onVariantHover(null, filteredTime);
		}
	};

	scrollToSlot = (scrollDuration, scrollToSlot) => {
		this.removeListeners();

		const slotRef = this.slotRefs[scrollToSlot];
		const scrollDiff = this.getScrollDiffFor(slotRef);
		smoothScroll(scrollDiff + pageYOffset, scrollDuration, () => {
			if (this.ismounted) {
				this.attachListeners();
			}
		});
	};

	/**
	 * Calculates the amount to scroll to get this slot on the top
	 * @param slotRef the ref of VariantSlotComponent
	 * @returns {number} the amount to scroll to align this slot to the top of the list
	 */
	getScrollDiffFor = slotRef => {
		if (this.ismounted && slotRef) {
			const seatingSection = document.getElementsByClassName(
				'seat-time-selector-wrapper',
			)[0];
			const headerNode = document.getElementsByClassName(
				'mobile-header',
			)[0];
			const boundingRect = slotRef.wrapper.getBoundingClientRect();
			return (
				boundingRect.top -
				( seatingSection && headerNode ? (seatingSection.offsetHeight + headerNode.offsetHeight): 0)
			);
		}
		return 0;
	};

	isVariantAvailableAtFilteredTime(tourDetails) {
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

	getVariantSlotsComponents() {
		return this.sortedVariantSlotsProps.map((variantSlotsProps, index) => {
			const {
				id,
				onStageChange,
				seatSelection,
				onVariantHover,
			} = this.props;
			const { tour } = variantSlotsProps;
			const isAvailable = this.isVariantAvailableAtFilteredTime(
				variantSlotsProps,
			);
			return (
				<VariantSlotsComponent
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
					{...variantSlotsProps}
					onVariantHighlight={time => {
						onVariantHover(tour.get('id'), time);
						this.scrollToSlot(this.scrollDuration, index);
					}}
				/>
			);
		});
	}

	render() {
		return (
			<div
				className={`variant-slots-list-wrapper ${
					this.props.seatSelection ? 'selection' : ''
				}`}
			>
				{this.getVariantSlotsComponents()}
			</div>
		);
	}
}
