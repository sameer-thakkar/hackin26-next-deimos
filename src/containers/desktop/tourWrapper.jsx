import React from 'react';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import styled from 'styled-components';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setTourOrdering,
} from 'Actions/booking';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { strings } from 'Constants/strings';
import TourItem from 'Components/desktop/tourItem';
import Button from 'Components/common/button';
import { BOOKING_FLOW_STAGE, FLEXIBLE_START_TIME } from 'Constants/constants';
import {
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
	getSelectedTime,
	getSelectedVariantId,
	getTourOrdering,
} from 'Utils/stateUtils';
import {
	compareTime,
	getHumanReadableTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { log } from 'Utils/logUtils';
import { getPriceTag } from 'Utils/pricingUtils';
import {
	bookingFlowPush,
	getFirstAvailableTimeAcrossTours,
	getFlexiTours,
} from 'Utils/bookingFlowUtils';
import { takeOutKeys } from 'Utils/gen';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import moment from 'moment';

const TourSelectionPageWrapper = styled.div`
	width: 100%;
	position: relative;
	display: flex;
	flex-wrap: wrap;

	.tour-item-wrapper {
		margin: 2em 3.5em 0 0;
		width: 26em;
		position: relative;
		transition: all 0.2s ease-in-out 0s;
		border: solid 1px #eee;
		background: ${colors.GREY.FA};
		cursor: pointer;

		.tour-item-content {
			height: 100%;

			.content {
				height: 100%;
				display: flex;
				flex-direction: column;

				.center-section {
					flex: 1;
					display: flex;
					flex-direction: column;
				}
			}
		}

		&.is-available {
			&:hover {
				box-shadow: 0px 3px 4px #cbcbcb;

				.button-wrapper {
					.tour-select-button {
						background-image: linear-gradient(
							109deg,
							#fd6280,
							${colors.PINK}
						);
						color: ${colors.WHITE};

						.chevron-white {
							display: initial;
						}

						.chevron-red {
							display: none;
						}
					}
				}
			}
		}

		&.is-unavailable {
			background-color: ${colors.WHITE};
		}

		.top-section {
			width: 100%;
			background: ${colors.GREY.FA};
			padding: 2rem;
			display: flex;
			justify-content: space-between;
			flex-direction: column;

			.name {
				span {
					font-family: ${fonts.GRAPHIK};
					font-size: 1.8em;
					font-weight: bold;
					line-height: 1.28;
					text-align: left;
					color: ${colors.CHARCOAL};
				}
			}

			.top-bottom {
				.price-spacing {
					display: flex;
					align-items: center;
				}

				.seats-left {
					display: flex;
					align-items: center;
					padding-top: 1.5em;

					span {
						font-size: 1.5rem;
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

		.center-section {
			width: 100%;
			background: ${colors.WHITE};

			.desc {
				> span {
					margin: 2rem;
					display: block;
					font-family: ${fonts.AVENIR};
					font-size: 1.5rem;
					font-weight: 400;
					line-height: 1.77;
					text-align: left;
					color: ${colors.CHARCOAL};
				}
			}

			.tour-schedule-wrapper {
				padding: 0 0 2rem 0;
				margin: 2rem 2rem 0 2rem;
				border-bottom: 1px dotted #eee;
				display: grid;
				grid-row-gap: 0.8rem;

				svg {
					fill: #4fc3f7;
					width: 1.4em;
					height: 1.3em;
					margin-right: 0.8em;
				}

				.duration-wrapper {
					.duration-text {
						font-size: 1.5rem;
					}
				}
			}
		}

		.button-wrapper {
			width: 100%;
			background: ${colors.WHITE};
			transition: all 0.2s ease-in-out 0s;
			height: auto;
			padding: 2rem 0;

			.tour-button {
				width: 22.2rem;
				margin: 0 auto;
				line-height: 4.8rem;
				height: 4.8rem;
				text-transform: uppercase;
				background-image: linear-gradient(
					109deg,
					${colors.WHITE},
					${colors.WHITE}
				);
				font-size: 1.6rem;
				font-family: ${fonts.GRAPHIK};
				display: flex;
				align-items: center;
				justify-content: center;

				span {
					line-height: 1;
				}

				svg {
					height: 0.8em;
					width: 0.8em;
					margin-left: 0.3em;
					transform: translateY(-0.5px);

					&.chevron-white {
						display: none;
					}
				}
			}

			.tour-select-button {
				color: ${colors.PINK};
				border: 1px solid ${colors.PINK};
			}

			.tour-unavailable-button {
				cursor: default;
				pointer-events: none;
				opacity: 0.5;
				color: ${colors.CHARCOAL};
				border: 1px solid ${colors.CHARCOAL};
			}
		}

		.next-available {
			margin: 2rem 2rem 0 2rem;
			display: block !important;
			cursor: pointer;

			.text-copy {
				span {
					font-size: 1.2rem;
					font-weight: 300;
					color: #777777;
				}
			}

			.exact-time {
				span {
					font-size: 1.5rem;
					font-family: ${fonts.GRAPHIK};
					font-weight: 500;
					text-decoration: underline;
					color: ${colors.CYAN};
				}
			}
		}

		.content {
			> .next-available {
				display: none;
			}
		}

		&.is-unavailable {
			cursor: default;
		}
	}

	.checkout-button-single-tour {
		width: 40em;
		height: 6em;
		margin-top: 0;
		background: ${colors.WHITE};
		transition: all 0.2s ease-in-out 0s;

		.tour-select-button {
			width: 100%;
			line-height: 6rem;
			text-transform: capitalize;
			height: 6rem;
			font-size: 1.6rem;
			font-family: ${fonts.GRAPHIK};
		}
	}
`;

const TourWrapper = ({
	id,
	params,
	pricing,
	product,
	selectedDate,
	selectedTime,
	onTourClick,
	saveTourSortingOrder,
	tourOrdering,
	setNextAvailableDate,
	host,
	onDateChange,
	onTimeChange,
	cookies,
	selectedVariantId,
	onVariantChange,
}) => {
	/*
		In all the cases time, tour id will be taken from the tour item when we will click on it.
		In case we have single tour then we have only checkout button which will have the tour id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in tour is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Tour + Flexi Start
	*/
	const onCheckoutClick = (tourId, variantId, selectedTime) => {
		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.
			const firstAvailStartTime = getFirstAvailableTimeAcrossTours(
				pricing,
				selectedDate,
				selectedTime,
			);
			onTourItemClick(tourId, variantId, firstAvailStartTime);
		} else {
			onTourItemClick(tourId, variantId, selectedTime);
		}
	};

	const onTourItemClick = (
		tourId,
		variantId,
		selectedTimeFromCard,
		selectedDateFromCard,
	) => {
		const { lang } = params;

		if (selectedTimeFromCard) {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;

			onTourClick(id, selectedTimeFromCard, pricing, tourId);
			onVariantChange({ id, variantId });
			bookingFlowPush({
				id,
				lang,
				stage,
				date: selectedDate,
				time: selectedTime,
				tourId,
				variantId,
			});
		} else {
			log('Time not selected!');
		}
	};

	const getNextDatesAvailable = id => {
		const { sortedInventoryDates, inventoryMap } = pricing;
		let nextDatesAvailable = new List();
		sortedInventoryDates.forEach(date => {
			if (date >= selectedDate && inventoryMap.hasIn([date, id])) {
				const isAvailable = inventoryMap.getIn([date, id]).size > 0;
				nextDatesAvailable = isAvailable
					? nextDatesAvailable.push(date)
					: nextDatesAvailable;
			}
		});
		return nextDatesAvailable;
	};

	const setNextAvailableTime = (nextDatesAvailable, id) => {
		const { inventoryMap } = pricing;
		let nextAvailableDate = '';
		let nextAvailableTime = '';
		let isNextAvailableTime = false;
		nextDatesAvailable.some(date => {
			const availableTimeSlots = inventoryMap.getIn([date, id]).size;
			[...Array(availableTimeSlots)].some((_, i) => {
				const availableTime = inventoryMap.getIn([
					date,
					id,
					i,
					'startTime',
				]);
				nextAvailableTime = availableTime;
				if (
					compareTime(availableTime, selectedTime, selectedDate) ||
					date !== selectedDate ||
					selectedTime === FLEXIBLE_START_TIME
				) {
					isNextAvailableTime = true;
					return true;
				}
				return false;
			});
			nextAvailableDate = date;
			return isNextAvailableTime;
		});
		if (
			nextAvailableDate === selectedDate &&
			!compareTime(nextAvailableTime, selectedTime, selectedDate) &&
			selectedTime !== FLEXIBLE_START_TIME
		) {
			nextAvailableTime = '';
			nextAvailableDate = '';
		}
		return { nextAvailableDate, nextAvailableTime };
	};

	const getNextAvailableInventory = (nextAvailableDate, id) => {
		const { inventoryMap } = pricing;
		return inventoryMap.getIn([nextAvailableDate, id, 0]);
	};

	const getNextAvailableInfo = id => {
		const nextDatesAvailable = getNextDatesAvailable(id);
		if (nextDatesAvailable.size > 0) {
			const nextAvailableInfo = setNextAvailableTime(
				nextDatesAvailable,
				id,
			);
			let { nextAvailableDate, nextAvailableTime } = nextAvailableInfo;
			const nextAvailableDateInfo = nextAvailableDate;
			const nextAvailableJsTime = nextAvailableTime;
			const nextAvailableJsDate = nextAvailableDate;
			if (nextAvailableTime && nextAvailableDate) {
				nextAvailableDate = moment(
					localDateToJsDate(nextAvailableDate),
				).format('MMM, D ddd');
				nextAvailableTime = getHumanReadableTime(nextAvailableTime);
				return {
					nextAvailableDate,
					nextAvailableTime,
					nextAvailableInventory: getNextAvailableInventory(
						nextAvailableDateInfo,
						id,
					),
					nextAvailableJsTime,
					nextAvailableJsDate,
				};
			}
		}
		return null;
	};

	const getTourList = (pricing, selectedDate, selectedTime) => {
		const { inventoryMap, inventoryMapByDateTime, tourMap } = pricing;
		const allKeys = tourMap ? takeOutKeys(tourMap) : [];
		const availableTours = [];
		let unavailableTours = [];
		if (selectedDate && selectedTime) {
			const datedInventory = inventoryMap.get(selectedDate);
			if (
				selectedTime === FLEXIBLE_START_TIME ||
				getFlexiTours(tourMap)?.size > 1
			) {
				const flexiTours = getFlexiTours(tourMap);
				const tourIdsWithFlexibleTime = flexiTours
					? takeOutKeys(flexiTours)
					: [];
				datedInventory
					.filter(
						x =>
							tourIdsWithFlexibleTime.indexOf(
								String(x.getIn([0, 'tourId'])),
							) !== -1,
					)
					.forEach(inv => {
						const tourId = String(inv.getIn([0, 'tourId']));
						const tour = tourMap.getIn([String(tourId), 0]);
						const variantId = tour?.get('variantId');
						availableTours.push({
							id: tourId,
							variantId,
							isAvailable: true,
							nextAvailable: null,
							tour,
							inventory: inv.get(0),
						});
					});
			} else {
				const filteredInventoryByTime = inventoryMapByDateTime.hasIn([
					selectedDate,
					selectedTime,
				])
					? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
					: new List();
				if (filteredInventoryByTime) {
					filteredInventoryByTime.forEach(inv => {
						const tourId = String(inv.get('tourId'));
						const tour = tourMap.getIn([String(tourId), 0]);
						const variantId = tour?.get('variantId');
						availableTours.push({
							id: tourId,
							variantId,
							isAvailable: true,
							nextAvailable: null,
							tour,
							inventory: inv,
						});
					});
				}
			}
			const availableTourKeys = availableTours.map(tour => tour.id);
			const unavailableTourKeys = allKeys
				.filter(x => !availableTourKeys.includes(x))
				.sort((a, b) => Number(a.id) - Number(b.id));

			unavailableTours = unavailableTourKeys
				.map(id => {
					const tourId = String(id);
					const tour = tourMap.getIn([String(tourId), 0]);
					const variantId = tour?.get('variantId');
					const nextInfo = getNextAvailableInfo(id);
					return {
						id: tourId,
						variantId,
						isAvailable: false,
						isNextAvailable: !!nextInfo,
						nextAvailable: {
							nextAvailableDate: nextInfo
								? nextInfo.nextAvailableDate
								: null,
							nextAvailableTime: nextInfo
								? nextInfo.nextAvailableTime
								: null,
							nextAvailableJsTime: nextInfo
								? nextInfo.nextAvailableJsTime
								: null,
							nextAvailableJsDate: nextInfo
								? nextInfo.nextAvailableJsDate
								: null,
						},
						tour,
						inventory: nextInfo
							? nextInfo.nextAvailableInventory
							: null,
					};
				})
				.sort(
					(a, b) =>
						Number(b.isNextAvailable) - Number(a.isNextAvailable),
				);
		} else {
			return null;
		}
		return availableTours.concat(unavailableTours);
	};

	/*
		This function should return any information which we want
		from other tours so that current tour can have styles
		which depends on other tours.
		For eg: if any of the tours has limitedSeats then we would
		need some empty space in tours where we have a lot of seats
		but we don't want to show only 5 seats left
	*/
	const getCustomStyles = tourList => {
		let maxNameLength = 0;
		let limitedSeats = false;
		let isSomeTourUnavailable = false;
		tourList.forEach(({ isAvailable, tour, inventory, nextAvailable }) => {
			if (isAvailable) {
				if (
					inventory &&
					inventory.get('remaining') < 10 &&
					inventory.get('availability') === 'LIMITED'
				) {
					limitedSeats = true;
				}
			}
			// Checking values inside nextAvailable object since {} will return true
			if (
				!isAvailable &&
				nextAvailable &&
				nextAvailable.nextAvailableTime &&
				nextAvailable.nextAvailableDate
			) {
				isSomeTourUnavailable = true;
			}
			if (tour) {
				const { variantName: name } = tour;
				maxNameLength = Math.max(name.length, maxNameLength);
			}
		});

		// Calculating name div height
		let maxHeight = Math.ceil(maxNameLength / 20);
		if (maxHeight > 0) {
			maxHeight = `${maxHeight * 2}em`;
		} else {
			maxHeight = 'auto';
		}
		return {
			nameHeight: maxHeight,
			limitedSeats,
			isSomeTourUnavailable,
		};
	};

	const getToursHTML = (pricing, selectedDate, selectedTime) => {
		const tourList = getTourList(pricing, selectedDate, selectedTime);
		// For single tour
		if (tourList.length === 1) {
			const item = tourList[0];
			return item.isAvailable ? (
				<div className='checkout-button-single-tour'>
					<Button
						onClick={() =>
							onCheckoutClick(
								item.id,
								item.variantId,
								selectedTime,
							)
						}
						styleClassName='tour-select-button'
					>
						{strings.CMN_NEXT.toLowerCase()}
					</Button>
				</div>
			) : (
				<div>
					<span>Item not available</span>
				</div>
			);
		}
		// For multi tour case
		const { currency, priceProfileMap } = pricing;
		const customStyle = getCustomStyles(tourList);
		// Sort tour list
		const { allTags: productAllTags } = product;

		let sortedTourList;
		if (tourOrdering?.size > 0) {
			// Sort according to previous values
			sortedTourList = tourList.sort(tourSortBySavedOrder);
		} else {
			sortedTourList = tourList.sort(tourSortingLogic);
			// save sorted order in store
			saveTourSortingOrder(
				id,
				sortedTourList.map(x => x.id),
			);
		}
		return sortedTourList.map(
			({
				id: tourId,
				variantId,
				isAvailable,
				nextAvailable,
				tour,
				inventory,
			}) => (
				<TourItem
					id={id}
					key={tour}
					tour={tour}
					variantId={variantId}
					tourId={tourId}
					inventory={inventory}
					isAvailable={isAvailable}
					nextAvailable={nextAvailable}
					onTourItemClick={onTourItemClick}
					setNextAvailableDate={setNextAvailableDate}
					setNextAvailableTime={setNextAvailableTime}
					selectedDate={selectedDate}
					selectedTime={selectedTime}
					currency={currency}
					priceProfileMap={priceProfileMap}
					customStyle={customStyle}
				/>
			),
		);
	};

	const tourSortBySavedOrder = (a, b) =>
		tourOrdering.findIndex(tourId => tourId === a.id) -
		tourOrdering.findIndex(tourId => tourId === b.id);

	/* Sorting logic:
		1. Sort by Price (if unavailable sort by next available price)
		2. If next available not present, keep at last
	*/
	const tourSortingLogic = (a, b) => {
		if (a.isAvailable && !b.isAvailable) {
			return -1; // a < b
		} else if (!a.isAvailable && b.isAvailable) {
			return 1; // // a > b
		} else if (a.isAvailable && b.isAvailable) {
			// Both Available case: Sort by price
			const { currency, priceProfileMap } = pricing;
			const { price: priceOfA } = getPriceTag(
				a.inventory,
				priceProfileMap,
				currency,
			);
			const { price: priceOfB } = getPriceTag(
				b.inventory,
				priceProfileMap,
				currency,
			);
			// if same price then sort according to start time
			if (priceOfA === priceOfB) {
				const aStartTime = a.inventory.get('startTime');
				const bStartTime = b.inventory.get('startTime');
				if (aStartTime < bStartTime) {
					return -1;
				}
				return 1;
			}
			return priceOfA - priceOfB;
		}
		// both inventory unavailable case, assume equal, no sorting logic
		return 0;
	};

	if (!selectedDate || !selectedTime) {
		return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
	}
	if (!pricing) {
		return <span>Pricing object not found.</span>;
	}
	return (
		<TourSelectionPageWrapper>
			{getToursHTML(pricing, selectedDate, selectedTime)}
		</TourSelectionPageWrapper>
	);
};

TourWrapper.propTypes = {
	id: PropTypes.string,
	params: PropTypes.object,
	pricing: PropTypes.object,
	product: PropTypes.object,
	selectedDate: PropTypes.string,
	selectedTime: PropTypes.string,
	onTourClick: PropTypes.func.isRequired,
	saveTourSortingOrder: PropTypes.func.isRequired,
	tourOrdering: PropTypes.instanceOf(List),
	setNextAvailableDate: PropTypes.func,
	host: PropTypes.string,
	onDateChange: PropTypes.func,
	onTimeChange: PropTypes.func,
	cookies: PropTypes.object.isRequired,
	selectedVariantId: PropTypes.number,
	onVariantChange: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	selectedDate: getSelectedDate(state, ownProps.id),
	selectedTime: getSelectedTime(state, ownProps.id),
	selectedVariantId: getSelectedVariantId(state, ownProps.id),
	tourOrdering: getTourOrdering(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	host: getHost(state),
	hsid: getSandboxID(state),
	product: getProduct(state, ownProps.id),
});

const mapDispatchToProps = dispatch => ({
	onVariantChange({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
	},
	onTourClick(id, time, pricing, tourId) {
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	saveTourSortingOrder(id, tourOrdering) {
		dispatch(setTourOrdering({ id, tourOrdering }));
	},
	setNextAvailableDate({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	setNextAvailableTime({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
});

const TourWrapperSection = withRouter(
	withCookies(connect(mapStateToProps, mapDispatchToProps)(TourWrapper)),
);

export default TourWrapperSection;
