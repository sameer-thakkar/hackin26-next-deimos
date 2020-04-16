import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import SvgVariantSlotComponent from './svgVariantSlotComponent';
import DateUtils from 'Utils/dateUtils';
import PricingUtils from 'Utils/pricingUtils';
import Gen from 'Utils/gen';

class SvgVariantSlotList extends React.PureComponent {
	static propTypes = {
		tourGroupId: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		selectedDate: PropTypes.string.isRequired,
		selectedTime: PropTypes.string,
		highlightedTourId: PropTypes.number,
		onVariantHover: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onRemoveClickedTour: PropTypes.func.isRequired,
		onVariantItemClick: PropTypes.func.isRequired,
	};

	getVariantsHTML = (
		pricing,
		selectedDate,
		selectedTime,
		highlightedTourId,
	) => {
		const variantList = this.getVariantList(
			pricing,
			selectedDate,
			selectedTime,
		);
		const { currency, priceProfileMap } = pricing;
		const { tourGroupId, onVariantItemClick, onVariantHover } = this.props;
		return variantList.map(
			({ id, isAvailable, nextAvailable, tour, inventory }) => (
				<SvgVariantSlotComponent
					tourGroupId={tourGroupId}
					key={tour}
					tour={tour}
					inventory={inventory}
					isAvailable={isAvailable}
					nextAvailable={nextAvailable}
					variantId={id}
					onVariantItemClick={onVariantItemClick}
					onVariantHover={onVariantHover}
					currency={currency}
					priceProfileMap={priceProfileMap}
					isHighlighted={Number(id) === highlightedTourId}
				/>
			),
		);
	};

	getVariantList = (pricing, selectedDate, selectedTime) => {
		const { inventoryMapByDateTime, tourMap } = pricing;
		const allKeys = Gen.takeOutKeys(tourMap);
		const availableVariants = [];
		const unavailableVariants = [];
		if (selectedDate && selectedTime) {
			const filteredInventoryByTime = inventoryMapByDateTime.hasIn([
				selectedDate,
				selectedTime,
			])
				? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
				: new List();
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach(inv => {
					const variantId = String(inv.get('tourId'));
					const tour = tourMap.getIn([variantId, 0]);
					availableVariants.push({
						id: variantId,
						isAvailable: true,
						nextAvailable: null,
						tour,
						inventory: inv,
					});
				});
			}
			const availableVariantsKeys = availableVariants.map(
				variant => variant.id,
			);
			const unavailableVariantsKeys = allKeys.filter(
				x => !availableVariantsKeys.includes(x),
			);
			unavailableVariantsKeys.forEach(id => {
				const variantId = String(id);
				const tour = tourMap.getIn([variantId, 0]);
				const nextInfo = this.getNextAvailableInfo(id);
				unavailableVariants.push({
					id: variantId,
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
		return this.sortVariantListByPrice(availableVariants).concat(
			this.sortVariantListById(unavailableVariants),
		);
	};

	getNextDatesAvailable = id => {
		const { selectedDate, pricing } = this.props;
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

	getNextAvailableTime = (nextAvailableDate, id) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap.getIn([nextAvailableDate, id, 0, 'startTime']);
	};

	getNextAvailableInventory = (nextAvailableDate, id) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap.getIn([nextAvailableDate, id, 0]);
	};

	getNextAvailableInfo = id => {
		let nextAvailableDate = '';
		let nextAvailableTime = '';
		const nextDatesAvailable = this.getNextDatesAvailable(id);
		if (nextDatesAvailable.size > 0) {
			nextAvailableDate = nextDatesAvailable.first();
			const dateTime = DateUtils.localDateToJsDate(nextAvailableDate);
			const formattedNextAvailableDate = DateUtils.format(
				dateTime,
				'ddd, mmm dd',
			);
			if (nextAvailableDate) {
				nextAvailableTime = this.getNextAvailableTime(
					nextAvailableDate,
					id,
				);
				if (nextAvailableTime) {
					nextAvailableTime = DateUtils.getHumanReadableTime(
						nextAvailableTime,
					);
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

	sortVariantListById = variantList =>
		variantList.sort((a, b) => Number(a.id) - Number(b.id));

	sortVariantListByPrice = variantList =>
		variantList.sort((a, b) => {
			const priceOfA = Number(
				PricingUtils.getListingPriceFromInventory(a.inventory),
			);
			const priceOfB = Number(
				PricingUtils.getListingPriceFromInventory(b.inventory),
			);
			return priceOfA - priceOfB;
		});

	render() {
		const {
			pricing,
			selectedDate,
			selectedTime,
			highlightedTourId,
			onVariantHover,
		} = this.props;
		return (
			<div className='svg-variant-slot-list-wrapper'>
				<div
					className='variant-slots-scrolling-wrapper'
					onMouseLeave={() => onVariantHover(0)}
				>
					{this.getVariantsHTML(
						pricing,
						selectedDate,
						selectedTime,
						highlightedTourId,
					)}
				</div>
			</div>
		);
	}
}

export default SvgVariantSlotList;
