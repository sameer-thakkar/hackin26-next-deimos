import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Utils */
import StateUtils from 'Utils/stateUtils';
import PricingUtils from 'Utils/pricingUtils';
import { isSingleVariantProduct } from 'Utils/bookingFlowUtils';
import DateUtils from 'Utils/dateUtils';
/* Actions */
import { setBookingTime } from 'Actions/booking';
/* Components */
import TimeListItem from 'Components/desktop/timeListItem';
import RadioTimeButton from 'Components/desktop/radioTimeButton';
import Dropdown from 'Components/core/common/dropdown';

class TimeSelectorElement extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onTimeChange: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
		if (this.props.booking.get('selectedDate')) {
			this.computeTimeInventoryMap(this.props);
			this.selectFirstAvailableTimeSlot();
		}
	}

	state = { isDropdownOpen: false };

	componentWillUpdate(nextProps) {
		if (
			this.props.booking.get('selectedDate') !==
			nextProps.booking.get('selectedDate')
		) {
			this.computeTimeInventoryMap(nextProps);
			this.selectFirstAvailableTimeSlot();
		}
	}

	onTimeSlotClick = selectedTimeKey => {
		const { onTimeChange, id } = this.props;
		onTimeChange({
			id,
			time: selectedTimeKey,
		});
	};

	onDropdownOpen = () => {
		this.setState({ isDropdownOpen: true });
	};

	onDropdownClose = () => {
		this.setState({ isDropdownOpen: false });
	};

	onDropdownSelect = () => {
		this.setState({ isDropdownOpen: false });
	};

	onDropDownItemSelect = selectedTimeSlot => {
		this.onTimeSlotClick(selectedTimeSlot);
	};

	getTimeItemsToDisplay = () =>
		this.timeInventoryMap
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'));

	getTimeSlotHTMLVerticalMode() {
		const {
			currency,
			priceProfileMap,
			inventoryStructure,
			tours,
		} = this.props.pricing;
		const { selectedTime } = this.props.booking;
		const timeListItems = this.getTimeItemsToDisplay();
		const isSingleVariant = isSingleVariantProduct(inventoryStructure);
		const list = timeListItems
			.map((invList, timeSlot) => {
				const isActive = timeSlot === selectedTime;
				const priceTag = PricingUtils.getMinPriceTag(
					invList,
					priceProfileMap,
					currency,
				);
				const inventory = isSingleVariant ? invList.get(0) : null; // Since single variant
				const tourObject = isSingleVariant ? tours.get(0) : null; // Since single variant
				return this.getVerticalTimeListItem(
					inventory,
					timeSlot,
					isActive,
					priceTag,
					this.timeSlotsItemsLength === 1,
					isSingleVariant,
					false, // isFlexi
					tourObject,
				);
			})
			.toArray()
			.sort((a, b) => DateUtils.timeComparator(a, b)); // keep this .toArray in react also
		return list;
	}

	getTimeListDropDown() {
		const { isDropdownOpen } = this.state;
		const { selectedTime } = this.props.booking;
		const timeSlotsList = this.getTimeSlotHTMLVerticalMode();
		const selectedIndex = timeSlotsList.findIndex(
			x => x.key === selectedTime,
		);
		return (
			<div className='time-list'>
				<Dropdown
					open={isDropdownOpen}
					selectedIndex={selectedIndex}
					onOpen={this.onDropdownOpen}
					onClose={this.onDropdownClose}
					onSelect={this.onDropdownSelect}
				>
					{timeSlotsList}
				</Dropdown>
			</div>
		);
	}

	getTimeHorizontalList() {
		const { selectedTime } = this.props.booking;
		const timeItemsList = this.getTimeItemsToDisplay();
		const list = timeItemsList
			.map((invList, timeSlot) => {
				const slotTimeKey = timeSlot;
				const isActive = slotTimeKey === selectedTime;
				return this.getHorizontalTimeBlock(
					timeSlot,
					isActive,
					slotTimeKey,
				);
			})
			.toArray()
			.sort((a, b) => DateUtils.timeComparator(a, b));
		return <div className='horizontal-time-list'>{list}</div>;
	}

	getHorizontalTimeBlock = (timeSlot, isActive, slotTimeKey) => (
		<RadioTimeButton
			key={timeSlot}
			timeSlot={timeSlot}
			isActive={isActive}
			timeSlotKey={slotTimeKey}
			onTimeSlotClick={this.onTimeSlotClick}
		/>
	);

	getVerticalTimeListItem = (
		inventory,
		timeSlot,
		isActive,
		priceTag,
		singleTimeSlotMode,
		isSingleVariant,
		isFlexi,
		tourObject,
	) => (
		<TimeListItem
			key={timeSlot}
			inventory={inventory}
			timeSlot={timeSlot}
			isActive={isActive}
			priceTag={priceTag}
			singleTimeSlotMode={singleTimeSlotMode}
			onDropDownItemSelect={this.onDropDownItemSelect}
			isSingleVariant={isSingleVariant}
			isFlexi={isFlexi}
			tourObject={tourObject}
		/>
	);

	getFirstAvailableTimeKey = () =>
		this.timeInventoryMap
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'))
			.keySeq()
			.get(0);

	computeTimeInventoryMap(nextProps) {
		const { booking, pricing } = nextProps;
		const selectedDate = booking.get('selectedDate');
		const timeSlotsInvMap = pricing
			.getIn(['inventoryMap', selectedDate])
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'));
		this.timeInventoryMap = pricing.getIn(['inventoryMap', selectedDate]);
		this.timeSlotsItemsLength = timeSlotsInvMap ? timeSlotsInvMap.size : 0;
	}
	selectFirstAvailableTimeSlot() {
		const firstAvailTimeKey = this.getFirstAvailableTimeKey();
		if (firstAvailTimeKey) {
			this.onTimeSlotClick(firstAvailTimeKey);
		}
	}
	render() {
		if (!this.props.booking.get('selectedDate')) {
			return null;
		}
		return (
			<div className='time-selector-wrapper'>
				{this.timeSlotsItemsLength <= 2
					? this.getTimeHorizontalList()
					: this.getTimeListDropDown()}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	pricing: StateUtils.getPricing(state, ownProps.id),
	booking: StateUtils.getBooking(state, ownProps.id),
});

const mapDispatchToProps = dispatch => ({
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
});

const TimeSelectorWrapper = connect(
	mapStateToProps,
	mapDispatchToProps,
)(TimeSelectorElement);
export default TimeSelectorWrapper;
