import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import groupBy from 'lodash.groupby';
import styled from 'styled-components';
import { getFontDetailsByLabel, TabularDropdown } from '@headout/aer';

/* Utils */
import { getBooking, getPricing } from 'Utils/stateUtils';
import { getMinPriceTag } from 'Utils/pricingUtils';
import { isSingleTourProduct } from 'Utils/bookingFlowUtils';
import { timeComparator } from 'Utils/dateUtils';
import { flatten } from 'Utils/gen';

/* Actions */
import { setBookingTime } from 'Actions/booking';

/* Components */
import TimeListItem from 'Components/common/timeListItem';
import TourTimeButton from 'Components/desktop/TourTimeButton';
import { Chevron } from 'Assets/commonSvgs';
/* Constants */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import fonts from 'Static/typography/fonts';

const TimeListDropdown = styled.div`
	padding: 0;
	display: grid;

	.core-dropdown-wrapper {
		width: 100%;
	}

	.core-dropdown {
		width: 40rem;
		height: unset;
		padding: 0 1.6rem 0 0.8rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 4px;
		border: 1px solid
			${({ highlight }) =>
				highlight ? colors.DS_WARNING_RED.LIGHT_TONE1 : colors.GREY.E2};
		background-clip: padding-box;

		&:hover {
			box-shadow: 0 3px 4px ${colors.GREY.F3};
		}

		.inner-label {
			position: sticky;
			top: 0;
			z-index: 100;
			background: ${colors.GREY.F8};
			width: 100%;
			font-size: 11px;
			line-height: 14px;
			padding: 12px;
			border-radius: 4px 4px 0 0;
		}

		.list {
			position: absolute;
			top: 9.75rem;
			margin-bottom: 5rem;
			width: 100%;
			max-height: 40rem;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;
			padding: 1.2rem 0;
			box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
			border: 0.5px solid rgba(250, 250, 250, 0.6);
			border-radius: 8px;
			overflow: auto;
			box-sizing: border-box;
			left: 0;

			.list-item {
				position: relative;
				width: 100%;
				height: unset;
				padding: 0 0.8rem;
				display: flex;
				align-items: center;
				list-style: none;
				border: none;

				.time-zone {
					display: none;
				}
			}
			.list-item:last-child > div {
				border-bottom: none;
			}
			.list-item:hover {
				border-left: none;
			}
		}

		.list {
			.timezone-suffix {
				display: none;
			}
		}
		& .list {
			.list-item:hover {
				.time-availability .time {
					color: ${colors.GREY_DS.G2};
				}
				.from-price-wrapper .right-content .final-price {
					color: ${colors.GREY_DS.G3};
				}
			}
		}

		.selected-list-item {
			display: flex;
			align-items: center;
			width: 100%;
			height: 100%;
			cursor: pointer;

			.price-block {
				display: none;
			}

			.core-arrow-wrapper {
				height: unset;
				padding: 2rem 0;
				width: initial;

				svg {
					height: 0.85rem;
				}
			}

			svg.dropdown-arrow {
				right: 1.5em;
				width: 1.5em;
				height: 1.5em;
			}

			.time-list-item-container {
				padding-right: 3.6em;
				border-left: none !important;
				margin-left: 0 !important;

				.from-price-wrapper {
					display: none;
				}
			}

			.slot-info,
			.time-slot-booster {
				display: none;
			}
		}
	}

	.time-list-item-container {
		display: flex;
		flex-direction: row;
		width: 100%;
		height: unset;
		padding: 2rem 0;
		align-items: center;
		justify-content: flex-start;
		cursor: pointer;

		&.single-time-slot-container {
			padding-left: 2rem;
			padding-right: 2rem;
			padding-top: 0;
			border-bottom: none;
			display: initial;
		}

		.time-availability {
			display: flex;
			flex-direction: column;

			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				text-align: left;
				color: ${colors.GREY['44']};
			}

			.single-time-slot {
				font-size: 1.2rem;
			}

			.seats-left {
				display: flex;
				align-items: center;
				padding-top: 0.2em;

				span {
					font-size: 1.2rem;
					text-align: left;
					color: ${colors.YELLOW};
					display: flex;
					align-items: center;

					svg {
						fill: ${colors.YELLOW};
						width: 1.2em;
						height: 1.2em;
						margin-right: 0.3em;
					}
				}
			}
		}
	}

	.time-list-button-container {
		padding: 0 2em;
		height: 5.8em;
		margin-right: 2.4em;
		display: flex;
		justify-content: center;
		align-items: center;
		border: 0.1em solid ${colors.GREY.DA};
		cursor: pointer;

		&:hover {
			.time {
				color: ${colors.PURPS};
			}
		}

		.time {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.7rem;
			line-height: 2rem;
			text-align: left;
			color: ${colors.GREY['44']};

			&.active {
				color: ${colors.PURPS};
			}
		}

		&.active {
			border: 0.1rem solid ${colors.PURPS};
			border-bottom: 0.4rem solid ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 4rem;
		grid-row-gap: 1.2rem;

		.time-list-item-container {
			margin: 0.5rem 0;
			border: 0.1rem solid ${colors.GREY.E2};
			border-radius: 6px;
			height: initial;
			min-height: initial;

			.time-availability {
				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.5rem;
					line-height: 2rem;
					color: ${colors.GREY['44']};

					&.active {
						color: ${colors.PURPS};
					}
				}
			}

			&.active {
				border: 0.1rem solid ${colors.PURPS_LEVEL[10]};
				background: ${colors.PURPS_LEVEL[10]};
			}
		}
	}
`;

const Placeholder = styled.div`
	display: flex;
	width: 100%;
	margin-left: 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

class TimeSelectorElement extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onTimeChange: PropTypes.func,
	};

	constructor(props) {
		super(props);
		if (this.props.booking?.selectedDate) {
			this.computeTimeInventoryMap(this.props);
			this.selectFirstAvailableTimeSlot();
		}
	}

	state = { isDropdownOpen: false };

	UNSAFE_componentWillUpdate(prevProps) {
		const { booking, pricing } = this.props;
		const { selectedDate } = booking ?? {};
		const { booking: prevBooking, pricing: prevPricing } = prevProps;
		if (
			booking?.selectedDate !== prevBooking?.selectedDate ||
			pricing?.[selectedDate] !== prevPricing?.[selectedDate]
		) {
			this.computeTimeInventoryMap(this.props);
			this.selectFirstAvailableTimeSlot();
		}
	}

	onTimeSlotClick = ({ selectedTimeKey, defaultSelection }) => {
		const { onTimeChange, id } = this.props;
		onTimeChange({
			id,
			time: selectedTimeKey,
			defaultSelection,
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

	onDropDownItemSelect = selectedTimeKey => {
		this.onTimeSlotClick({ selectedTimeKey });
	};

	getTimeItemsToDisplay = () =>
		groupBy(flatten(this.timeInventoryMap), 'startTime');

	getTimeSlotHTMLVerticalMode() {
		const { currency, inventoryStructure, tours } = this.props.pricing;
		const { selectedTime } = this.props.booking;
		const timeListItems = this.getTimeItemsToDisplay();
		const hasSingleTour = isSingleTourProduct(inventoryStructure);
		return Object.keys(timeListItems)
			.map(timeSlot => {
				const invList = timeListItems[timeSlot];
				const isActive = timeSlot === selectedTime;
				const priceTag = getMinPriceTag({
					inventories: invList,
					currency,
				});
				const inventory = hasSingleTour ? invList?.[0] : null; // Since single tour
				const tourObject = hasSingleTour ? tours?.[0] : null; // Since single tour
				return this.getVerticalTimeListItem({
					inventory,
					timeSlot,
					isActive,
					priceTag,
					singleTimeSlotMode: this.timeSlotsItemsLength === 1,
					hasSingleTour,
					isFlexi: false, // isFlexi
					tourObject,
					duration: null, // need tour selected to show duration (DVT flow only)
					inventoryType: null, // need tour selected (DVT flow only)
				});
			})

			.sort((a, b) => timeComparator(a, b));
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
				<TimeListDropdown>
					<TabularDropdown
						open={isDropdownOpen}
						selectedIndex={selectedIndex}
						onOpen={this.onDropdownOpen}
						onClose={this.onDropdownClose}
						onSelect={this.onDropdownSelect}
						Chevron={Chevron}
						placeholder={
							<Placeholder>
								{strings.VP_TITLE_SELECT_TIME_SLOT}
							</Placeholder>
						}
					>
						{timeSlotsList}
					</TabularDropdown>
				</TimeListDropdown>
			</div>
		);
	}

	getTimeHorizontalList() {
		const { selectedTime } = this.props.booking;
		const timeItemsList = this.getTimeItemsToDisplay();
		const list = Object.keys(timeItemsList)
			.map(timeSlot => {
				const slotTimeKey = timeSlot;
				const isActive = slotTimeKey === selectedTime;
				return this.getHorizontalTimeBlock(
					timeSlot,
					isActive,
					slotTimeKey,
				);
			})

			.sort((a, b) => timeComparator(a, b));
		return <div className='horizontal-time-list'>{list}</div>;
	}

	getHorizontalTimeBlock = (timeSlot, isActive, slotTimeKey) => (
		<TourTimeButton
			key={timeSlot}
			timeSlot={timeSlot}
			isActive={isActive}
			timeSlotKey={slotTimeKey}
			onTimeSlotClick={selectedTimeKey =>
				this.onTimeSlotClick({ selectedTimeKey })
			}
			disableActiveCursor={this.props?.disableCursor}
		/>
	);

	getVerticalTimeListItem = ({
		inventory,
		timeSlot,
		isActive,
		priceTag,
		singleTimeSlotMode,
		hasSingleTour,
		isFlexi,
		tourObject,
		duration,
		inventoryType,
	}) => (
		<TimeListItem
			key={timeSlot}
			inventory={inventory}
			timeSlot={timeSlot}
			isActive={isActive}
			priceTag={priceTag}
			singleTimeSlotMode={singleTimeSlotMode}
			onDropDownItemSelect={this.onDropDownItemSelect}
			hasSingleTour={hasSingleTour}
			isFlexi={isFlexi}
			duration={duration}
			tourObject={tourObject}
			inventoryType={inventoryType}
		/>
	);

	getFirstAvailableTimeKey = () =>
		Object.keys(groupBy(flatten(this.timeInventoryMap), 'startTime'))?.[0];

	computeTimeInventoryMap(nextProps) {
		const { booking, pricing } = nextProps;
		const selectedDate = booking?.selectedDate;
		const timeSlotsInvMap = groupBy(
			flatten(pricing?.inventoryMap?.[selectedDate]),
			'startTime',
		);
		this.timeInventoryMap = pricing?.inventoryMap?.[selectedDate];
		this.timeSlotsItemsLength = timeSlotsInvMap
			? Object.keys(timeSlotsInvMap).length
			: 0;
	}
	selectFirstAvailableTimeSlot() {
		const firstAvailTimeKey = this.getFirstAvailableTimeKey();
		if (firstAvailTimeKey) {
			this.onTimeSlotClick({
				selectedTimeKey: firstAvailTimeKey,
				defaultSelection: true,
			});
		}
	}
	render() {
		if (!this.props.booking?.selectedDate) {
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
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
});

const mapDispatchToProps = dispatch => ({
	onTimeChange({ id, time, defaultSelection }) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
	},
});

const TimeSelectorWrapper = connect(
	mapStateToProps,
	mapDispatchToProps,
)(TimeSelectorElement);
export default TimeSelectorWrapper;
