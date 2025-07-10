import React from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TabularDropdown from '@headout/aer/src/atoms/DropdownList';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TimeListItem from 'Components/common/timeListItem';
import TourTimeButton from 'Components/desktop/TourTimeButton';

import { Chevron } from 'Assets/commonSvgs';

import { timeComparator } from 'Utils/dateUtils';
import { flatten } from 'Utils/gen';
import { getMinPriceTag } from 'Utils/pricingUtils';
import {
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { setBookingTime } from 'Actions/booking';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TimeListDropdown = styled.div`
	padding: 0;
	display: grid;

	.core-dropdown-wrapper {
		width: 100%;
	}

	.list {
		transform: translateY(-28px);
	}

	.core-dropdown {
		width: 25rem;
		height: unset;
		padding: 0 1rem 0 0.5rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 4px;
		border: 1px solid
			${({
				// @ts-expect-error TS(2339): Property 'highlight' does not exist on type 'Pick<... Remove this comment to see the full error message
				highlight,
			}) =>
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
			top: 6.0938rem;
			margin-bottom: 3.125rem;
			width: 100%;
			max-height: 25rem;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;
			padding: 0.75rem 0;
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
				padding: 0 0.5rem;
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
				padding: 1.25rem 0;
				width: initial;

				svg {
					height: 0.5313rem;
				}
			}

			svg.dropdown-arrow {
				right: 0.9375rem;
				width: 0.9375rem;
				height: 0.9375rem;
			}

			.time-list-item-container {
				padding-right: 2.25rem;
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
		padding: 1.25rem 0;
		align-items: center;
		justify-content: flex-start;
		cursor: pointer;

		&.single-time-slot-container {
			padding-left: 1.25rem;
			padding-right: 1.25rem;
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
				font-size: 0.75rem;
			}

			.seats-left {
				display: flex;
				align-items: center;
				padding-top: 0.125rem;

				span {
					font-size: 0.75rem;
					text-align: left;
					color: ${colors.YELLOW};
					display: flex;
					align-items: center;

					svg {
						fill: ${colors.YELLOW};
						width: 0.75rem;
						height: 0.75rem;
						margin-right: 0.1875rem;
					}
				}
			}
		}
	}

	.time-list-button-container {
		padding: 0 1.25rem;
		height: 3.625rem;
		margin-right: 1.5rem;
		display: flex;
		justify-content: center;
		align-items: center;
		border: 0.0625rem solid ${colors.GREY.DA};
		cursor: pointer;

		&:hover {
			.time {
				color: ${colors.PURPS};
			}
		}

		.time {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.0625rem;
			line-height: 1.25rem;
			text-align: left;
			color: ${colors.GREY['44']};

			&.active {
				color: ${colors.PURPS};
			}
		}

		&.active {
			border: 0.0625rem solid ${colors.PURPS};
			border-bottom: 0.25rem solid ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 2.5rem;
		grid-row-gap: 0.75rem;

		.time-list-item-container {
			margin: 0.3125rem 0;
			border: 0.0625rem solid ${colors.GREY.E2};
			border-radius: 6px;
			height: initial;
			min-height: initial;

			.time-availability {
				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 0.9375rem;
					line-height: 1.25rem;
					color: ${colors.GREY['44']};

					&.active {
						color: ${colors.PURPS};
					}
				}
			}

			&.active {
				border: 0.0625rem solid ${colors.PURPS_LEVEL[10]};
				background: ${colors.PURPS_LEVEL[10]};
			}
		}
	}
`;

const Placeholder = styled.div`
	display: flex;
	width: 100%;
	margin-left: 0.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

const HorizontalTimeList = styled.div`
	display: flex;
	align-items: center;
`;

type TimeSelectorElementProps = {
	id?: string;
	pricing?: any;
	booking?: any;
	product?: any;
	onTimeChange?: (...args: any[]) => any;
};

type TimeSelectorElementState = any;

class TimeSelectorElement extends React.PureComponent<
	TimeSelectorElementProps,
	TimeSelectorElementState
> {
	constructor(props: TimeSelectorElementProps) {
		super(props);
		if (this.props.booking?.selectedDate) {
			this.computeTimeInventoryMap(this.props);
			this.selectFirstAvailableTimeSlot();
		}
	}

	state = { isDropdownOpen: false };

	componentDidUpdate(prevProps: any) {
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

	onTimeSlotClick = ({ selectedTimeKey, defaultSelection }: any) => {
		const { onTimeChange, id } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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

	onDropDownItemSelect = (selectedTimeKey: any) => {
		this.onTimeSlotClick({ selectedTimeKey });
	};

	getTimeItemsToDisplay = () =>
		groupBy(flatten((this as any).timeInventoryMap), 'startTime');

	getTimeSlotHTMLVerticalMode() {
		const { product, pricing, booking } = this.props;
		const { currency } = pricing;
		const { selectedTime, selectedDate } = booking;
		const timeListItems = this.getTimeItemsToDisplay();
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		return Object.keys(timeListItems)
			.map(timeSlot => {
				const invList = timeListItems[timeSlot];
				const isActive = timeSlot === selectedTime;
				const priceTag = getMinPriceTag({
					inventories: invList,
					currency,
				});
				const inventory = hasSingleVariant ? invList?.[0] : null; // Since single tour
				const tourObject = hasSingleVariant
					? getFirstAvailableTour({ pricing, selectedDate })
					: null;
				return this.getVerticalTimeListItem({
					inventory,
					timeSlot,
					isActive,
					priceTag,
					singleTimeSlotMode:
						(this as any).timeSlotsItemsLength === 1,
					hasSingleVariant: hasSingleVariant,
					isFlexi: false,
					tourObject,
					duration: null,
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
				return this.getHorizontalTimeBlock(timeSlot, isActive);
			})

			.sort((a, b) => timeComparator(a, b));
		return (
			<HorizontalTimeList className='horizontal-time-list'>
				{list}
			</HorizontalTimeList>
		);
	}

	getHorizontalTimeBlock = (timeSlot: any, isActive: any) => (
		<TourTimeButton
			key={timeSlot}
			timeSlot={timeSlot}
			isActive={isActive}
			onTimeSlotClick={selectedTimeKey =>
				// @ts-ignore
				this.onTimeSlotClick({ selectedTimeKey })
			}
			disableActiveCursor={(this.props as any)?.disableCursor}
		/>
	);

	getVerticalTimeListItem = ({
		inventory,
		timeSlot,
		isActive,
		priceTag,
		singleTimeSlotMode,
		hasSingleVariant,
		tourObject,
		duration,
		inventoryType,
	}: any) => (
		<TimeListItem
			key={timeSlot}
			inventory={inventory}
			timeSlot={timeSlot}
			isActive={isActive}
			priceTag={priceTag}
			singleTimeSlotMode={singleTimeSlotMode}
			onDropDownItemSelect={this.onDropDownItemSelect}
			hasSingleVariant={hasSingleVariant}
			duration={duration}
			tour={tourObject}
			inventoryType={inventoryType}
		/>
	);

	getFirstAvailableTimeKey = () =>
		Object.keys(
			groupBy(flatten((this as any).timeInventoryMap), 'startTime'),
		)?.[0];

	computeTimeInventoryMap(nextProps: any) {
		const { booking, pricing } = nextProps;
		const selectedDate = booking?.selectedDate;
		const timeSlotsInvMap = groupBy(
			flatten(pricing?.inventoryMap?.[selectedDate]),
			'startTime',
		);
		(this as any).timeInventoryMap = pricing?.inventoryMap?.[selectedDate];
		(this as any).timeSlotsItemsLength = timeSlotsInvMap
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
				{(this as any).timeSlotsItemsLength <= 2
					? this.getTimeHorizontalList()
					: this.getTimeListDropDown()}
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
});

const mapDispatchToProps = {
	onTimeChange: setBookingTime,
};

const TimeSelectorWrapper = connect(
	mapStateToProps,
	mapDispatchToProps,
)(TimeSelectorElement);

export default TimeSelectorWrapper;
