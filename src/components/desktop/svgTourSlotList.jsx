import React from 'react';
import PropTypes from 'prop-types';

import {
	format,
	getHumanReadableTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { takeOutKeys } from 'Utils/gen';
import { getListingPriceFromInventory } from 'Utils/pricingUtils';

import SvgTourSlotComponent from './svgTourSlotComponent';

class SvgTourSlotList extends React.Component {
	static propTypes = {
		tourGroupId: PropTypes.string,
		pricing: PropTypes.object,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		highlightedTourId: PropTypes.number,
		onTourHover: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onRemoveClickedTour: PropTypes.func.isRequired,
		onTourItemClick: PropTypes.func.isRequired,
	};

	getToursHTML = (
		pricing,
		selectedDate,
		selectedTime,
		highlightedTourId,
		name,
	) => {
		const tourList = this.getTourList(pricing, selectedDate, selectedTime);
		const { currency } = pricing;
		const {
			tourGroupId,
			onTourItemClick,
			onTourHover,
			selectedVariantId,
			selectedTourId,
		} = this.props;
		return tourList.map(
			({
				id,
				variantId,
				isAvailable,
				nextAvailable,
				tour,
				inventory,
			}) => (
				<SvgTourSlotComponent
					tourGroupId={tourGroupId}
					key={id}
					tour={tour}
					inventory={inventory}
					isAvailable={isAvailable}
					nextAvailable={nextAvailable}
					tourId={id}
					variantId={variantId}
					onTourItemClick={onTourItemClick}
					onTourHover={onTourHover}
					currency={currency}
					isHighlighted={
						Number(id) === selectedTourId ||
						Number(id) === highlightedTourId
					}
					pricing={pricing}
					mbName={name}
					isSelected={selectedTourId === Number(id)}
				/>
			),
		);
	};

	getTourList = (pricing, selectedDate, selectedTime) => {
		const { inventoryMapByDateTime, tourMap } = pricing;
		const allKeys = takeOutKeys(tourMap);
		const availableTours = [];
		const unavailableTours = [];
		if (selectedDate && selectedTime) {
			const filteredInventoryByTime = inventoryMapByDateTime?.[
				selectedDate
			]?.[selectedTime]
				? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
				: [];
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach(inv => {
					const tourId = String(inv?.tourId);
					const tour = tourMap?.[String(tourId)]?.[0];
					const variantId = tour?.variantId;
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
			const availableToursKeys = availableTours.map(tour => tour.id);
			const unavailableToursKeys = allKeys.filter(
				x => !availableToursKeys.includes(x),
			);
			unavailableToursKeys.forEach(id => {
				const tourId = String(id);
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const nextInfo = this.getNextAvailableInfo(id);
				unavailableTours.push({
					id: tourId,
					variantId,
					isAvailable: false,
					nextAvailable: {
						nextAvailableDate: nextInfo
							? nextInfo.nextAvailableDate
							: null,
						nextAvailableTime: nextInfo
							? nextInfo.nextAvailableTime
							: null,
					},
					tour,
					inventory: nextInfo
						? nextInfo.nextAvailableInventory
						: null,
				});
			});
		}
		return this.sortTourListByPrice(availableTours).concat(
			this.sortTourListById(unavailableTours),
		);
	};

	getNextDatesAvailable = id => {
		const { selectedDate, pricing } = this.props;
		const { sortedInventoryDates, inventoryMap } = pricing;
		let nextDatesAvailable = [];
		sortedInventoryDates.forEach(date => {
			if (date >= selectedDate && inventoryMap?.[date]?.[id]) {
				const isAvailable = inventoryMap?.[date]?.[id].length > 0;
				if (isAvailable) {
					nextDatesAvailable.push(date);
				}
			}
		});
		return nextDatesAvailable;
	};

	getNextAvailableTime = (nextAvailableDate, id) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap?.[nextAvailableDate]?.[id]?.[0]?.startTime;
	};

	getNextAvailableInventory = (nextAvailableDate, id) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap?.[nextAvailableDate]?.[id]?.[0];
	};

	getNextAvailableInfo = id => {
		let nextAvailableDate = '';
		let nextAvailableTime = '';
		const nextDatesAvailable = this.getNextDatesAvailable(id);
		if (nextDatesAvailable.length > 0) {
			nextAvailableDate = nextDatesAvailable?.[0];
			const dateTime = localDateToJsDate(nextAvailableDate);
			const formattedNextAvailableDate = format(dateTime, 'ddd, mmm dd');
			if (nextAvailableDate) {
				nextAvailableTime = this.getNextAvailableTime(
					nextAvailableDate,
					id,
				);
				if (nextAvailableTime) {
					nextAvailableTime = getHumanReadableTime(nextAvailableTime);
					return {
						nextAvailableDate: formattedNextAvailableDate,
						nextAvailableTime,
						nextAvailableInventory: this.getNextAvailableInventory(
							nextAvailableDate,
							id,
						),
					};
				}
			}
		}
		return null;
	};

	sortTourListById = tourList =>
		tourList.sort((a, b) => Number(a.id) - Number(b.id));

	sortTourListByPrice = tourList =>
		tourList.sort((a, b) => {
			const priceOfA = Number(getListingPriceFromInventory(a.inventory));
			const priceOfB = Number(getListingPriceFromInventory(b.inventory));
			return priceOfA - priceOfB;
		});

	render() {
		const {
			pricing,
			selectedDate,
			selectedTime,
			highlightedTourId,
			onTourHover,
			name,
		} = this.props;
		return (
			<div
				className='tour-slots-scrolling-wrapper'
				onMouseLeave={() => onTourHover(0)}
			>
				{this.getToursHTML(
					pricing,
					selectedDate,
					selectedTime,
					highlightedTourId,
					name,
				)}
			</div>
		);
	}
}

export default SvgTourSlotList;
