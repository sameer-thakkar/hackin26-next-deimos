import { Component, useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import TabularDropdown from '@headout/aer/src/atoms/DropdownList';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Text } from '@headout/eevee';

import FlexiTourTimeDetails from 'Components/common/flexiTourTimeDetails';
import TourTimeListItem from 'Components/common/tourTimeListItem';

import { Chevron } from 'Assets/commonSvgs';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getInventoryType,
	getSchedule,
	getSelectedInventoryDiscount,
	isFlexiStart,
	isFlexiTour,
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
import {
	getTourCityCode,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import {
	getBooking,
	getPricing,
	getProduct,
	getSelectedTourDate,
	getSelectedTourTime,
} from 'Utils/stateUtils';
import { getOpenCloseTime, isFreeGuidedTour } from 'Utils/tourUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setTourTime } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { FLEXIBLE_START_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourTimeDropdownWrapper = styled.div`
	.single-time-single-tour-wrapper {
		margin: 0;
		width: 25rem;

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
					font-size: 1.0625rem;
					line-height: 1.25rem;
					text-align: left;
					color: ${colors.GREY['44']};
				}

				.seats-left {
					display: flex;
					align-items: center;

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
							margin-right: 0.625rem;
						}
					}
				}
			}
		}

		.tour-schedule-wrapper {
			&.single-time-single-tour-flexi {
				svg {
					width: 0.875rem;
					height: 0.875rem;
					margin-right: 0.375rem;
					fill: ${colors.OCEAN_BLUE};
				}

				.open-close-time-wrapper {
					span {
						font-size: 1rem;
					}
				}

				.duration-wrapper {
					span {
						font-size: 0.75rem;
					}
				}
			}
		}
	}

	@media (max-width: 768px) {
		margin: 0.5rem 0;

		.single-time-single-tour-wrapper {
			width: unset;
			margin-bottom: 1.875rem;
		}
	}
`;

const TimeListDropdown = styled.div<{ modalView?: boolean }>`
	padding: 0;
	display: grid;
	max-height: 30rem;
	overflow: ${props => (props.modalView ? 'scroll' : 'visible')};

	.core-dropdown {
		width: 25rem;
		height: unset;
		padding: 0 1rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 8px;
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
			top: 3.75rem;
			margin-bottom: 3.125rem;
			width: 100%;
			max-height: 25rem;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;
			padding: 0 1.25rem;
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
				border-left: 0.25rem solid ${colors.WHITE};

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
		max-height: initial;
		padding-bottom: 0;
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
	showOriginalPriceAsPrimary?: boolean;
	customLabel?: string;
	cities?: any;
	intl: TIntlAdapter;
};

type TourTimeListState = any;

class TourTimeList extends Component<TourTimeListProps, TourTimeListState> {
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
			// eslint-disable-next-line react/no-is-mounted
			this.selectFirstAvailableTimeSlot();
		}
	}

	componentDidUpdate(prevProps: TourTimeListProps) {
		// only fire up if the selectedTourDate has a valid value
		if (
			!!this.props.selectedTourDate &&
			this.props.selectedTourDate !== prevProps.selectedTourDate
		) {
			// eslint-disable-next-line react/no-is-mounted
			this.selectFirstAvailableTimeSlot();
		}
	}

	// @ts-expect-error TS(7031): Binding element 'time' implicitly has an 'any' typ... Remove this comment to see the full error message
	trackTimeSelected = ({ time, id, tourId, tourIds, defaultSelection }) => {
		const { pricing, selectedTourDate, cities, product } = this.props;
		const timeZone = cities?.[getTourCityCode(product)]?.timeZone;
		const discount = getSelectedInventoryDiscount({
			pricing,
			tourId,
			date: selectedTourDate,
		});
		const isFGT = isFreeGuidedTour(String(id), String(tourId));

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_TIME_SELECTED,
			'Experience Time': time,
			[ANALYTICS_PROPERTIES.RANKING]: tourIds.indexOf(Number(tourId)) + 1,
			[ANALYTICS_PROPERTIES.NO_OF_TOURS]: tourIds?.length,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.TID]: tourId,
			[ANALYTICS_PROPERTIES.DISCOUNT]: !!discount,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: defaultSelection
				? 'Automatic'
				: 'User',
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]:
				computeDaysTillExperienceWithTime({
					experienceDate: selectedTourDate,
					experienceTime: time,
					timeZone,
				}),
			[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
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

		const { pricing, id, tourId, product } = this.props;
		const { tourIds } = pricing;
		trackEvent({
			eventName: 'Experience Time Dropdown Clicked',
			[ANALYTICS_PROPERTIES.TGID]: Number(id),
			[ANALYTICS_PROPERTIES.TID]: tourId,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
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
		const {
			selectedTourDate,
			selectedTourTime,
			pricing,
			product,
			tourId,
			showOriginalPriceAsPrimary,
			intl,
		} = this.props;
		const { inventoryMapByTourDate, currency } = pricing;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		const tour = getTour(pricing, tourId);
		// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
		const invSlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];
		return invSlots
			?.map((slot: any) => {
				const { startTime } = slot;
				const isActive = startTime === selectedTourTime;
				const { endTime, duration } = getSchedule(tour, slot, intl);
				const inventoryType = getInventoryType(tour);
				const openCloseTime = getOpenCloseTime(
					startTime,
					endTime,
					inventoryType,
					intl,
				);

				return (
					<TourTimeListItem
						key={startTime}
						timeSlot={startTime}
						isActive={isActive}
						// @ts-expect-error
						priceTag={getPriceTag(slot, currency)}
						singleTimeSlotMode={invSlots?.length === 1}
						hasSingleVariant={hasSingleVariant}
						// @ts-expect-error TS(2322): Type '((selectedTimeKey: any) => void) | null' is ... Remove this comment to see the full error message
						onDropDownItemSelect={
							isActive ? null : this.onDropDownItemSelect
						}
						duration={duration}
						inventoryType={inventoryType}
						openCloseTime={openCloseTime}
						showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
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
			customLabel,
			intl,
		} = this.props;
		const { isDropdownOpen } = this.state;
		const isDesktop = PlatformUtils.isDesktop();
		const tour = getTour(pricing, tourId);
		const hasFlexibleStartTime = isFlexiStart(tour);
		const title = modalView
			? intl.t('WHAT_TIME')
			: customLabel
			? customLabel
			: intl.t('SELECT_PREFERRED_TIME');

		if (
			selectedTourTime === FLEXIBLE_START_TIME ||
			(!selectedTourTime && hasFlexibleStartTime)
		) {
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
				<Box
					display='flex'
					flexDirection={isDesktop ? 'row' : 'column'}
					justifyContent='space-between'
					alignItems={isDesktop ? 'flex-end' : 'stretch'}
					maxWidth='49.5rem'
				>
					<Text
						textStyle={
							isDesktop || modalView
								? 'heading.regular'
								: 'heading.small'
						}
						mb='space.16'
					>
						{title}
					</Text>
					<TimeListDropdown
						modalView={modalView}
						data-qa-marker='time-dropdown'
					>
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
				</Box>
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
	cities: getZCitiesMap(ownProps?.zState),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
	selectedTourTime: getSelectedTourTime(state, ownProps.id, ownProps.tourId),
});

const mapDispatchToProps = {
	changeTourTime: setTourTime,
};

const TourTimeListWithIntl = (props: Omit<TourTimeListProps, 'intl'>) => {
	const intl = useIntlAdapter();
	return <TourTimeList {...props} intl={intl} />;
};

const selectTourTimeListZState = (state: TStoreState) => ({
	cities: getZCitiesMap(state),
});

const ConnectedTourTimeListWrapper = (ownProps: any) => {
	const zState = useZStore(selectTourTimeListZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<TourTimeListWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

export default ConnectedTourTimeListWrapper;
