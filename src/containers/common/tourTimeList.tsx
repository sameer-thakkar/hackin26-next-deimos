import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, TabularDropdown } from '@headout/aer';

import FlexiTourTimeDetails from 'Components/common/flexiTourTimeDetails';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourTimeListItem from 'Components/common/tourTimeListItem';

import { Chevron } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getInventoryType,
	getSchedule,
	getSelectedInventoryDiscount,
	isFlexiTour,
	isSingleTourProduct,
	validateTourTimeSelection,
} from 'Utils/bookingFlowUtils';
import {
	computeDaysTillExperienceWithTime,
	timeComparator,
} from 'Utils/dateUtils';
import {
	readTourDateSelection,
	readTourTimeSelection,
} from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPriceTag, getTour } from 'Utils/pricingUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getCitiesMap,
	getPricing,
	getProduct,
	getSelectedTourDate,
	getSelectedTourTime,
} from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { setTourTime } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourTimeDropdownWrapper = styled.div`
	.single-time-single-tour-wrapper {
		margin: 0;
		width: 40rem;

		.time-list-item-container {
			display: flex;
			flex-direction: row;
			width: 100%;
			align-items: flex-start;
			justify-content: flex-start;

			&.single-time-slot-container {
				padding-top: 0;
				border: 0;
				display: initial;
			}

			.time-availability {
				display: flex;
				flex-direction: column;

				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.7rem;
					line-height: 2rem;
					text-align: left;
					color: ${colors.GREY['44']};
				}

				.seats-left {
					display: flex;
					align-items: center;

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
							margin-right: 1em;
						}
					}
				}
			}
		}

		.tour-schedule-wrapper {
			&.single-time-single-tour-flexi {
				svg {
					width: 1.4rem;
					height: 1.4rem;
					margin-right: 0.6rem;
					fill: ${colors.OCEAN_BLUE};
				}

				.open-close-time-wrapper {
					span {
						font-size: 1.6rem;
					}
				}

				.duration-wrapper {
					span {
						font-size: 1.2rem;
					}
				}
			}
		}
	}

	@media (max-width: 768px) {
		margin: 2rem 0;

		.single-time-single-tour-wrapper {
			width: unset;
			margin-bottom: 3em;
		}
	}
`;

const TimeListDropdown = styled.div`
	padding: 0;
	display: grid;
	max-height: 48rem;
	overflow: ${props => ((props as any).modalView ? 'scroll' : 'visible')};

	.core-dropdown {
		width: 40rem;
		height: unset;
		padding: 0 1.6rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 4px;
		border: 1px solid ${colors.GREY.E2};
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
			top: 6rem;
			margin-bottom: 5rem;
			width: 100%;
			max-height: 40rem;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;
			padding: 0 2rem;
			box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
			border: 0.5px solid rgba(250, 250, 250, 0.6);
			border-radius: 8px;
			overflow: auto;
			box-sizing: border-box;

			.list-item {
				position: relative;
				width: 100%;
				height: unset;
				padding: 0;
				display: flex !important;
				align-items: center;
				border-bottom: 1px solid ${colors.GREY.E2};
				border-left: 0.4em solid ${colors.WHITE};

				.time-zone {
					display: none;
				}

				&:hover {
					.time-availability {
						.time {
							color: ${colors.PURPS};
						}
					}

					.from-price-wrapper {
						.right-content {
							.final-price {
								color: ${colors.PURPS};
							}
						}
					}
				}
			}
		}

		.list {
			.timezone-suffix {
				display: none;
			}
		}

		.selected-list-item {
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

			.slot-info {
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
		max-height: initial;
		padding-bottom: 0;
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

const TitleText = styled.div`
	margin: 2rem 0 2.4rem;

	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY['44']};

		@media (max-width: 768px) {
			${props =>
				(props as any).modalView
					? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
					: getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}

	@media (max-width: 768px) {
		margin: ${props =>
			(props as any).modalView ? '0 0 2.4rem' : '2rem 0 2.4rem'};
	}
`;

type TourTimeListProps = {
	id: string;
	tourId: string;
	product: any;
	pricing: any;
	booking: any;
	changeTourTime: (...args: any[]) => any;
	selectedTourDate?: string;
	selectedTourTime?: string;
	modalView?: boolean;
};

type TourTimeListState = any;

class TourTimeList extends React.Component<
	TourTimeListProps,
	TourTimeListState
> {
	state = {
		isDropdownOpen: false,
	};

	componentDidMount() {
		const { selectedTourDate, selectedTourTime, pricing, tourId } =
			this.props;
		if (!selectedTourDate || !pricing) {
			return;
		}
		const { tourMap } = pricing;
		const hasFlexiStartTime = isFlexiTour(tourMap, tourId);
		if (!selectedTourTime || hasFlexiStartTime) {
			this.selectFirstAvailableTimeSlot();
		}
	}

	componentDidUpdate(prevProps: TourTimeListProps) {
		if (this.props.selectedTourDate !== prevProps.selectedTourDate) {
			this.selectFirstAvailableTimeSlot();
		}
	}

	// @ts-expect-error TS(7031): Binding element 'time' implicitly has an 'any' typ... Remove this comment to see the full error message
	trackTimeSelected = ({ time, id, tourId, tourIds, defaultSelection }) => {
		// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
		const { pricing, selectedTourDate, citiesMap, product } = this.props;
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		const discount = getSelectedInventoryDiscount({
			pricing,
			tourId,
			date: selectedTourDate,
		});

		trackEvent({
			eventName: 'Experience Time Selected',
			'Experience Time': time,
			[ANALYTICS_PROPERTIES.RANKING]: tourIds.indexOf(Number(tourId)) + 1,
			[ANALYTICS_PROPERTIES.NO_OF_TOURS]: tourIds?.length,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.TID]: tourId,
			[ANALYTICS_PROPERTIES.DISCOUNT]: !!discount,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: defaultSelection
				? 'Automatic'
				: 'User',
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]:
				computeDaysTillExperienceWithTime({
					experienceDate: selectedTourDate,
					experienceTime: time,
					timeZone,
				}),
		});
	};

	onTimeSlotClick = ({
		selectedTimeKey,
		changeQuery,
		defaultSelection,
	}: any) => {
		const { changeTourTime, id, tourId, pricing } = this.props;
		const { tourIds } = pricing;
		if (changeQuery)
			this.trackTimeSelected({
				time: selectedTimeKey,
				id,
				tourId,
				tourIds,
				defaultSelection,
			});
		changeTourTime(
			{
				id,
				time: selectedTimeKey,
				tourId,
				tourIds,
				defaultSelection,
			},
			changeQuery,
		);
	};

	onDropdownOpen = () => {
		this.setState({ isDropdownOpen: true });

		const { pricing, id, tourId } = this.props;
		const { tourIds } = pricing;
		trackEvent({
			eventName: 'Experience Time Dropdown Clicked',
			[ANALYTICS_PROPERTIES.TGID]: Number(id),
			[ANALYTICS_PROPERTIES.TID]: tourId,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.RANKING]: tourIds.indexOf(Number(tourId)) + 1,
		});
	};

	onDropdownClose = () => this.setState({ isDropdownOpen: false });

	onDropdownSelect = () => this.setState({ isDropdownOpen: false });

	onDropDownItemSelect = (selectedTimeKey: any) => {
		// @ts-expect-error TS(2339): Property 'onClick' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { onClick } = this.props;
		this.onTimeSlotClick({ selectedTimeKey, changeQuery: true });
		if (onClick) onClick();
	};

	getTimeSlotHTMLVerticalMode = () => {
		const { selectedTourDate, selectedTourTime, pricing, tourId } =
			this.props;
		const { inventoryMapByTourDate, currency, inventoryStructure } =
			pricing;
		const isSingleTour = isSingleTourProduct(inventoryStructure);
		const tour = getTour(pricing, tourId);
		// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
		const invSlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];
		return invSlots
			?.map((slot: any) => {
				const { startTime } = slot;
				const isActive = startTime === selectedTourTime;
				const { endTime, duration } = getSchedule(tour, slot);
				const inventoryType = getInventoryType(tour);
				const openCloseTime = getOpenCloseTime(
					startTime,
					endTime,
					inventoryType,
				);

				return (
					<TourTimeListItem
						key={startTime}
						timeSlot={startTime}
						isActive={isActive}
						// @ts-expect-error
						priceTag={getPriceTag(slot, currency)}
						singleTimeSlotMode={invSlots?.length === 1}
						isSingleTour={isSingleTour}
						// @ts-expect-error TS(2322): Type '((selectedTimeKey: any) => void) | null' is ... Remove this comment to see the full error message
						onDropDownItemSelect={
							isActive ? null : this.onDropDownItemSelect
						}
						duration={duration}
						inventoryType={inventoryType}
						openCloseTime={openCloseTime}
					/>
				);
			})

			.sort((a: any, b: any) => timeComparator(a, b));
	};

	getTimeListDropDown = () => {
		const {
			selectedTourTime,
			pricing,
			tourId,
			selectedTourDate,
			modalView,
		} = this.props;
		const { isDropdownOpen } = this.state;
		const isDesktop = PlatformUtils.isDesktop();

		if (selectedTourTime === FLEXIBLE_START_TIME) {
			return (
				<FlexiTourTimeDetails
					pricing={pricing}
					// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
					date={selectedTourDate}
					tourId={tourId}
				/>
			);
		}
		const timeSlotsList = this.getTimeSlotHTMLVerticalMode();
		if (timeSlotsList?.length > 1) {
			const selectedIndex = timeSlotsList.findIndex(
				(x: any) => x.key === selectedTourTime,
			);
			return (
				<>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<TitleText modalView={modalView}>
						<LSpan className='select-text'>
							{modalView
								? strings.WHAT_TIME
								: strings.SELECT_PREFERRED_TIME}
						</LSpan>
					</TitleText>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<TimeListDropdown modalView={modalView}>
						{isDesktop ? (
							<TabularDropdown
								open={isDropdownOpen}
								selectedIndex={selectedIndex}
								onOpen={this.onDropdownOpen}
								onClose={this.onDropdownClose}
								onSelect={this.onDropdownSelect}
								Chevron={Chevron}
							>
								{timeSlotsList}
							</TabularDropdown>
						) : (
							timeSlotsList
						)}
					</TimeListDropdown>
				</>
			);
		} else if (timeSlotsList?.length === 1) {
			return (
				<div className='single-time-single-tour-wrapper'>
					{timeSlotsList}
				</div>
			);
		}
		return null;
	};

	getFirstAvailableTimeKey = () => {
		const {
			pricing: { inventoryMapByTourDate },
			tourId,
			selectedTourDate,
		} = this.props;
		// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
		return inventoryMapByTourDate?.[tourId]?.[selectedTourDate]?.[0]
			?.startTime;
	};

	selectFirstAvailableTimeSlot = () => {
		// If flexible timings the selectedTime should be FLEXIBLE_START_TIME otherwise select the first time slot
		const { id, pricing, tourId } = this.props;
		const { tourMap } = pricing;
		const hasFlexiStartTime = isFlexiTour(tourMap, tourId);
		if (hasFlexiStartTime) {
			this.onTimeSlotClick({
				selectedTimeKey: FLEXIBLE_START_TIME,
				changeQuery: false,
				defaultSelection: true,
			});
		} else {
			const cachedTime = validateTourTimeSelection(
				pricing,
				readTourDateSelection(id, tourId),
				readTourTimeSelection(id, tourId),
				tourId,
			);
			const defaultTimeSelection =
				cachedTime || this.getFirstAvailableTimeKey();
			if (defaultTimeSelection) {
				this.onTimeSlotClick({
					selectedTimeKey: defaultTimeSelection,
					changeQuery: false,
					defaultSelection: true,
				});
			}
		}
	};

	render() {
		const { selectedTourDate } = this.props;

		if (!selectedTourDate) {
			return null;
		}

		return (
			<TourTimeDropdownWrapper className='tour-time-dropdown-wrapper'>
				{this.getTimeListDropDown()}
			</TourTimeDropdownWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
	selectedTourTime: getSelectedTourTime(state, ownProps.id, ownProps.tourId),
});

const mapDispatchToProps = {
	changeTourTime: setTourTime,
};

const TourTimeListWrapper = connect(
	mapStateToProps,
	mapDispatchToProps,
)(TourTimeList);

export default TourTimeListWrapper;
