import React from 'react';

import {
	format,
	getHumanReadableTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { takeOutKeys } from 'Utils/gen';
import { getListingPriceFromInventory } from 'Utils/pricingUtils';

import SvgTourSlotComponent from './svgTourSlotComponent';

type Props = {
	tourGroupId?: string;
	pricing?: any;
	selectedDate?: string;
	selectedTime?: string;
	highlightedTourId?: number;
	onTourHover: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	availableSeatsMap?: any;
	onRemoveClickedTour: (...args: any[]) => any;
	onTourItemClick: (...args: any[]) => any;
};

class SvgTourSlotList extends React.Component<Props> {
	getToursHTML = (
		pricing: any,
		selectedDate: any,
		selectedTime: any,
		highlightedTourId: any,
		name: any,
	) => {
		const tourList = this.getTourList(pricing, selectedDate, selectedTime);
		const { currency } = pricing;
		const {
			tourGroupId,
			onTourItemClick,
			onTourHover,
			// @ts-expect-error TS(2339): Property 'selectedVariantId' does not exist on typ... Remove this comment to see the full error message
			selectedVariantId,
			// @ts-expect-error TS(2339): Property 'selectedTourId' does not exist on type '... Remove this comment to see the full error message
			selectedTourId,
		} = this.props;
		return tourList.map(
			({
				// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
				id,
				// @ts-expect-error TS(7031): Binding element 'variantId' implicitly has an 'any... Remove this comment to see the full error message
				variantId,
				// @ts-expect-error TS(7031): Binding element 'isAvailable' implicitly has an 'a... Remove this comment to see the full error message
				isAvailable,
				// @ts-expect-error TS(7031): Binding element 'nextAvailable' implicitly has an ... Remove this comment to see the full error message
				nextAvailable,
				// @ts-expect-error TS(7031): Binding element 'tour' implicitly has an 'any' typ... Remove this comment to see the full error message
				tour,
				// @ts-expect-error TS(7031): Binding element 'inventory' implicitly has an 'any... Remove this comment to see the full error message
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

	getTourList = (pricing: any, selectedDate: any, selectedTime: any) => {
		const { inventoryMapByDateTime, tourMap } = pricing;
		const allKeys = takeOutKeys(tourMap);
		// @ts-expect-error TS(7034): Variable 'availableTours' implicitly has type 'any... Remove this comment to see the full error message
		const availableTours = [];
		// @ts-expect-error TS(7034): Variable 'unavailableTours' implicitly has type 'a... Remove this comment to see the full error message
		const unavailableTours = [];
		if (selectedDate && selectedTime) {
			const filteredInventoryByTime = inventoryMapByDateTime?.[
				selectedDate
			]?.[selectedTime]
				? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
				: [];
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach((inv: any) => {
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
			// @ts-expect-error TS(7005): Variable 'availableTours' implicitly has an 'any[]... Remove this comment to see the full error message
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
		// @ts-expect-error TS(7005): Variable 'availableTours' implicitly has an 'any[]... Remove this comment to see the full error message
		return this.sortTourListByPrice(availableTours).concat(
			// @ts-expect-error TS(7005): Variable 'unavailableTours' implicitly has an 'any... Remove this comment to see the full error message
			this.sortTourListById(unavailableTours),
		);
	};

	getNextDatesAvailable = (id: any) => {
		const { selectedDate, pricing } = this.props;
		const { sortedInventoryDates, inventoryMap } = pricing;
		// @ts-expect-error TS(7034): Variable 'nextDatesAvailable' implicitly has type ... Remove this comment to see the full error message
		let nextDatesAvailable = [];
		sortedInventoryDates.forEach((date: any) => {
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			if (date >= selectedDate && inventoryMap?.[date]?.[id]) {
				const isAvailable = inventoryMap?.[date]?.[id].length > 0;
				if (isAvailable) {
					nextDatesAvailable.push(date);
				}
			}
		});
		// @ts-expect-error TS(7005): Variable 'nextDatesAvailable' implicitly has an 'a... Remove this comment to see the full error message
		return nextDatesAvailable;
	};

	getNextAvailableTime = (nextAvailableDate: any, id: any) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap?.[nextAvailableDate]?.[id]?.[0]?.startTime;
	};

	getNextAvailableInventory = (nextAvailableDate: any, id: any) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap?.[nextAvailableDate]?.[id]?.[0];
	};

	getNextAvailableInfo = (id: any) => {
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

	sortTourListById = (tourList: any) =>
		tourList.sort((a: any, b: any) => Number(a.id) - Number(b.id));

	sortTourListByPrice = (tourList: any) =>
		tourList.sort((a: any, b: any) => {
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
			// @ts-expect-error TS(2339): Property 'name' does not exist on type 'Readonly<P... Remove this comment to see the full error message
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
