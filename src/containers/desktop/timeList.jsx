import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
/* Utils */
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	isDigitalExperienceCity,
	isDiscountedFutureProductType,
} from 'Utils/stateUtils';
import { getMinPriceTag } from 'Utils/pricingUtils';
import {
	getDiscountedFuturesTours,
	getFlexiTours,
	isFlexiTourInfo,
	isSingleTimeProduct,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getLocalTimezoneSuffix, timeComparator } from 'Utils/dateUtils';
/* Actions */
import { setBookingTime } from 'Actions/booking';
/* Components */
import TimeListItem from 'Components/desktop/timeListItem';
import TimeButton from 'Components/desktop/timeButton';
import Dropdown from 'Components/common/dropdown';
import TourSchedule from 'Components/desktop/tourSchedule';
/* Constants */
import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { removeSubArrayFromArray, takeOutKeys } from 'Utils/gen';
import { strings } from 'Constants/strings';

class TimeList extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onTimeChange: PropTypes.func,
		product: PropTypes.object,
		isDigitalExperienceCity: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.computeTimeInventoryMap(this.props);
	}

	state = {
		isDropdownOpen: false,
	};

	componentDidMount() {
		const {
			booking: { selectedDate },
		} = this.props;
		if (!selectedDate) {
			return;
		}
		this.computeTimeInventoryMap(this.props);
		const isFlexiStartTime = this.getTimeItemsToDisplay()
			.insertFlexiStartTime;
		/* using flexibleTiming condition because it will set the selectedTime
		 to some fixed value and onClicking back other timeSlot will became unavailable*/
		if (!this.props.booking.get('selectedTime') || isFlexiStartTime) {
			this.selectFirstAvailableTimeSlot();
		}
	}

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

	/*
    If we have flexible start time items then club the
    items of type FLEXI_START into one and make
    Flexible Timing as a selectable option, rest everything else remains same
  */
	getTimeItemsToDisplay = () => {
		// Checking if any flexible tours exist, if yes filter them out
		const { tourMap } = this.props.pricing;
		const flexiToursMap = getFlexiTours(tourMap);
		let insertFlexiStartTime = false;
		let flexiToursTimeInventoryMap;
		if (flexiToursMap.size > 0) {
			insertFlexiStartTime = true;
			const flexiToursIds = takeOutKeys(flexiToursMap);
			flexiToursTimeInventoryMap = this.timeInventoryMap.filter(
				x =>
					flexiToursIds.indexOf(String(x.getIn([0, 'tourId']))) ===
					-1,
			);
		} else {
			flexiToursTimeInventoryMap = this.timeInventoryMap;
		}
		flexiToursTimeInventoryMap = flexiToursTimeInventoryMap
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'));
		return { insertFlexiStartTime, flexiToursTimeInventoryMap };
	};

	getMinPriceTagForFlexiTime = (
		tourMap,
		inventoryMapByDateTime,
		selectedDate,
		priceProfileMap,
		currency,
	) => {
		/* Find flexi tour items possible and pass that inventory list to calculate the min price possible */
		const flexiToursMap = getFlexiTours(tourMap);
		const flexiToursIds = takeOutKeys(flexiToursMap);
		// Doing map here to support the getMinPriceTag func which expects something like
		// {id: {invObj}}
		// Here we have {id: {0: {invObj}}}
		const flexiInvList = this.timeInventoryMap
			.filter(
				x =>
					flexiToursIds.indexOf(String(x.getIn([0, 'tourId']))) !==
					-1,
			)
			.map(x => x.get(0));
		return getMinPriceTag(flexiInvList, priceProfileMap, currency);
	};

	getTimeSlotHTMLVerticalMode() {
		const {
			currency,
			priceProfileMap,
			inventoryMapByDateTime,
			tourMap,
			inventoryStructure,
			tours,
		} = this.props.pricing;
		const { selectedTime, selectedDate } = this.props.booking;
		const {
			insertFlexiStartTime,
			flexiToursTimeInventoryMap,
		} = this.getTimeItemsToDisplay();
		const hasSingleTour = isSingleTourProduct(inventoryStructure);
		const list = flexiToursTimeInventoryMap
			.map((invList, timeSlot) => {
				const isActive = timeSlot === selectedTime;
				const priceTag = getMinPriceTag(
					invList,
					priceProfileMap,
					currency,
				);
				const inventory = hasSingleTour ? invList.get(0) : null; // Since single tour
				const tourObject = hasSingleTour ? tours.get(0) : null; // Since single tour
				return this.getVerticalTimeListItem(
					inventory,
					timeSlot,
					isActive,
					priceTag,
					this.timeSlotsItemsLength === 1,
					hasSingleTour,
					false, // isFlexi
					tourObject,
				);
			})
			.toArray()
			.sort((a, b) => timeComparator(a, b)); // keep this .toArray in react also
		let flexiStartTimeHTML;
		if (insertFlexiStartTime) {
			flexiStartTimeHTML = this.getVerticalTimeListItem(
				null, // We're not showing Only 5 seats left in flexi single tour case for now
				FLEXIBLE_START_TIME,
				selectedTime === FLEXIBLE_START_TIME,
				this.getMinPriceTagForFlexiTime(
					tourMap,
					inventoryMapByDateTime,
					selectedDate,
					priceProfileMap,
					currency,
				),
				this.timeSlotsItemsLength === 1,
				hasSingleTour,
				true, // isFlexi
				null, // Not required in flexi case
			);
			if (list.length > 0) {
				// In case of single item, list will be empty if the item is of flexy type.
				return [flexiStartTimeHTML, ...list];
			}
			return [flexiStartTimeHTML];
		}
		return list;
	}

	getTimeListDropDown() {
		const {
			booking: { selectedTime },
			isDigitalExperienceCity,
		} = this.props;
		const { isDropdownOpen } = this.state;
		const timeSlotsList = this.getTimeSlotHTMLVerticalMode();
		const timezoneSuffix = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';
		if (timeSlotsList.length > 1) {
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
						dropdownLabel={
							isDigitalExperienceCity
								? strings.formatString(
										strings.TIMELIST_TIMEZONE_DISCLAIMER,
										timezoneSuffix,
								  )
								: null
						}
					>
						{timeSlotsList}
					</Dropdown>
				</div>
			);
		} else if (timeSlotsList.length === 1) {
			return (
				<div className='single-time-single-tour-wrapper'>
					{timeSlotsList}
				</div>
			);
		}
		return 'Time Slots List size is 0';
	}

	getTimeHorizontalList() {
		const {
			booking: { selectedTime },
		} = this.props;
		const {
			insertFlexiStartTime,
			flexiToursTimeInventoryMap,
		} = this.getTimeItemsToDisplay();
		const list = flexiToursTimeInventoryMap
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
			.sort((a, b) => timeComparator(a, b)); // FIXME: @himanshu toArray things causing too much perf overhead
		let flexiStartTimeHTML;
		if (insertFlexiStartTime) {
			flexiStartTimeHTML = this.getHorizontalTimeBlock(
				FLEXIBLE_START_TIME,
				selectedTime === FLEXIBLE_START_TIME,
				FLEXIBLE_START_TIME,
			);
			if (list.length > 0) {
				// In case of single item, list will be empty if the item is of flexy type.
				return (
					<div className='time-list'>
						{[flexiStartTimeHTML, ...list]}
					</div>
				);
			}
			return <div className='time-list'>{flexiStartTimeHTML}</div>;
		}
		return <div className='time-list'>{list}</div>;
	}

	getHorizontalTimeBlock = (timeSlot, isActive, slotTimeKey) => (
		<TimeButton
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
		hasSingleTour,
		isFlexi,
		tourObject,
	) => {
		const { lang = 'en', isDigitalExperienceCity } = this.props;
		return (
			<TimeListItem
				key={timeSlot}
				showTimezone={isDigitalExperienceCity}
				inventory={inventory}
				timeSlot={timeSlot}
				isActive={isActive}
				priceTag={priceTag}
				singleTimeSlotMode={singleTimeSlotMode}
				onDropDownItemSelect={this.onDropDownItemSelect}
				hasSingleTour={hasSingleTour}
				isFlexi={isFlexi}
				tourObject={tourObject}
				lang={lang}
			/>
		);
	};

	getSingleTimeSingleTourTime = () => {
		const {
			booking: { selectedDate },
			pricing: { tourMap, inventoryList, tours },
			isDigitalExperienceCity,
		} = this.props;
		const { isFlexiHomo } = isFlexiTourInfo(tourMap);
		const inventory = inventoryList.find(
			x => x.get('startDate') === selectedDate,
		);
		const timezoneSuffix = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';

		return (
			<div className='single-time-single-tour-wrapper'>
				{this.getTimeSlotHTMLVerticalMode()}
				{/* if flexi && single tour && single time, show time and duration below flexible time TourID: 904, 7422 */}
				{isFlexiHomo ? (
					<TourSchedule
						className='single-time-single-tour-flexi'
						tour={tours.get(0)}
						inventory={inventory}
						timezoneSuffix={timezoneSuffix}
					/>
				) : null}
			</div>
		);
	};

	getFirstAvailableTimeKey = () =>
		this.timeInventoryMap
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'))
			.keySeq()
			.sort(
				(a, b) => moment(a, 'H:m:s').unix() - moment(b, 'H:m:s').unix(),
			)
			.get(0);

	computeTimeInventoryMap(nextProps) {
		const {
			booking: { selectedDate },
			pricing,
		} = nextProps;
		if (!selectedDate) {
			return;
		}
		const { tourMap } = pricing;
		// Check how this can be done better.
		const timeSlotsInvMap = pricing
			.getIn(['inventoryMap', selectedDate])
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'));
		const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];
		const discountedFuturesTours = getDiscountedFuturesTours(tourMap);
		const discountedFuturesKeys = takeOutKeys(discountedFuturesTours);
		const allKeys = removeSubArrayFromArray(
			allTourKeys,
			discountedFuturesKeys,
		);
		this.timeInventoryMap = pricing
			.getIn(['inventoryMap', selectedDate])
			.filter(
				x => allKeys.indexOf(String(x.getIn([0, 'tourId']))) !== -1,
			);
		// Try this without setting length initially
		this.timeSlotsItemsLength = timeSlotsInvMap ? timeSlotsInvMap.size : 0;
	}

	selectFirstAvailableTimeSlot() {
		// If flexible timings the selectedTime should be FLEXIBLE_START_TIME otherwise select the first time slot
		const {
			pricing: { tourMap },
		} = this.props;
		const flexiToursMap = getFlexiTours(tourMap);
		if (flexiToursMap.size > 0) {
			this.onTimeSlotClick(FLEXIBLE_START_TIME);
		} else {
			// Refactor this, can be better implemented
			const firstAvailTimeKey = this.getFirstAvailableTimeKey();
			if (firstAvailTimeKey) {
				this.onTimeSlotClick(firstAvailTimeKey);
			}
		}
	}

	/*
		Important: Check for TGIDs while making changes.
			2920 (Single tour case),
			3938 (Flexi with horizontal list)
			617 (Flexi with dropdown)
			7442 (Single time, single tour and flexi)
	*/
	render() {
		const {
			pricing: { inventoryStructure },
			booking: { selectedDate },
			isMultiTourSingleAvailability,
		} = this.props;
		if (!selectedDate) {
			return null;
		}
		let timeListHtml;
		if (
			(isSingleTourProduct(inventoryStructure) ||
				isMultiTourSingleAvailability) &&
			isSingleTimeProduct(inventoryStructure)
		) {
			timeListHtml = this.getSingleTimeSingleTourTime();
		} else if (
			this.timeSlotsItemsLength <= 7 &&
			!isSingleTourProduct(inventoryStructure)
		) {
			timeListHtml = this.getTimeHorizontalList();
		} else {
			timeListHtml = this.getTimeListDropDown();
		}
		return <div className='time-list-wrapper'>{timeListHtml}</div>;
	}
}

const mapStateToProps = (state, ownProps) => ({
	pricing: getPricing(state, ownProps.id),
	lang: getCurrentLanguageCode(state),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
	isDiscountedFlow: isDiscountedFutureProductType(state),
});

const mapDispatchToProps = dispatch => ({
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
});

const TimeListWrapper = connect(mapStateToProps, mapDispatchToProps)(TimeList);

export default TimeListWrapper;
