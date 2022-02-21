import groupBy from 'lodash.groupby';
import { INVENTORY_TYPE, PROFILE_TYPE } from 'Constants/constants';
import {
	getAvailableInventory,
	getClientCurrency,
	getTour,
} from './pricingUtils';
import { getAMGroupProfile } from './bookingUtils';
import { format, getLocalTimezone, localDateTimetoJSDate } from './dateUtils';
import { getBreakupObject, getDiscount, getPricePayable } from './breakupUtils';
import { getMaxSubarrayIncreasingByN } from './arrayUtils';
import { getSmartLookUrl } from './smartLookUtils';
import { capitalizeFirstLetter } from './stringUtils';
import { strings } from 'Constants/strings';
import { getFirstAvailableTimeAcrossTours } from 'Utils/bookingFlowUtils';

export const getAMPeopleProfile = ({ groupSize, seatMapInfo }) => {
	const type =
		groupSize > 0 ? PROFILE_TYPE.PER_GROUP : PROFILE_TYPE.PER_PERSON;
	const groupProfile = getAMGroupProfile(groupSize);
	const personProfiles = [
		{
			type: 'ADULT',
			people: seatMapInfo.length,
			prices: seatMapInfo ? seatMapInfo.map(x => x.price) : null,
		},
	];
	return {
		type,
		personProfiles,
		groupProfile,
	};
};

export const getBookables = seatMapInfo => {
	if (seatMapInfo) {
		return seatMapInfo.map(seatInfo => ({
			bookableId: seatInfo.id,
			count: 1,
			unitPrice: seatInfo.price,
		}));
	}
	return null;
};

export const getSeatmapBookingDetails = ({
	pricing,
	booking,
	applyingPromo = false,
	comment,
}) => {
	const {
		id,
		selectedDate,
		selectedTime,
		selectedTourId,
		groupSize,
		promoObject,
		seatMapInfo,
		itineraryComment,
	} = booking;
	const appliedPromoCode =
		applyingPromo && promoObject && promoObject?.isApplied
			? promoObject?.appliedPromoCode
			: null;
	const couponCode =
		applyingPromo && promoObject
			? promoObject?.promoCode
			: appliedPromoCode;
	const peopleProfile = getAMPeopleProfile({
		groupSize,
		seatMapInfo,
	});

	const inventory = getAvailableInventory(
		{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
		pricing,
	);
	const inventoryTime = getFirstAvailableTimeAcrossTours(
		pricing,
		selectedDate,
		selectedTime,
	);
	const calipsoPriceProfileHid = inventory?.finalPriceProfile?.hid;
	const filteredTour = pricing?.tours.filter(
		tour => tour?.id === selectedTourId,
	);
	const tourHid = filteredTour?.[0]?.hid;
	const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
	const bookables = getBookables(seatMapInfo);
	const clientLanguage = booking?.language;
	const clientTimezone = getLocalTimezone();
	const clientCurrency = getClientCurrency(pricing);
	const billableValue = booking?.breakup?.billablePrice?.value;

	return {
		comment: `${getSmartLookUrl() || ''} ${comment}`,
		inventoryDate: selectedDate,
		inventoryTime,
		calipsoPriceProfileHid,
		tourGroupId: id,
		tourId: selectedTourId,
		tourHid,
		peopleProfile,
		couponCode,
		pricePayable,
		seatInfos: seatMapInfo,
		bookables,
		clientCurrency,
		clientLanguage,
		clientTimezone,
		billableValue,
		itineraryComment,
	};
};

export const getNetPricePayable = ({
	booking,
	deductPromoCodeDiscount = true,
	walletCredits = 0,
}) => {
	const { seatMapInfo, breakup } = booking;
	let totalPrice = 0;
	seatMapInfo.forEach(seatInfo => {
		totalPrice += seatInfo.price;
	});

	const promoDiscount = getDiscount(breakup);
	if (deductPromoCodeDiscount && promoDiscount) {
		totalPrice -= promoDiscount;
	}
	totalPrice = Math.max(totalPrice - walletCredits, 0);

	return totalPrice;
};

/**
 * @param booking
 * @returns {Array} [{number: 2, type: ADULT, price: 80.50},...] or [{number: 3, type: Tickets, price: 200}]
 */
export const getPricesWithSelections = booking => {
	const { seatMapInfo } = booking;
	let pricesWithSelections = [];
	const groupedSelectionSeats = groupBy(seatMapInfo, 'seatSection');
	Object.keys(groupedSelectionSeats).forEach(selection => {
		const selectionMapInfo = groupedSelectionSeats[selection];
		const groupedPriceSelection = groupBy(selectionMapInfo, 'price');
		Object.values(groupedPriceSelection).forEach(section => {
			pricesWithSelections.push({
				number: section.length,
				type: `${section?.[0]?.seatSection} ${
					section.length > 1 ? 'seats' : 'seat'
				}`,
				price: section?.[0]?.price,
				originalPrice: section?.[0]?.price,
			});
		});
	});
	return pricesWithSelections;
};

export const getSlotDescription = (booking, pricing) => {
	const { selectedDate, selectedTime } = booking;
	const dateTime = localDateTimetoJSDate(selectedDate, selectedTime);
	const date = format(dateTime, 'd mmm, dddd');
	const time = format(dateTime, 'h:MM tt');
	const tourId = booking?.selectedTourId;

	// Handle case of embedded seatmaps - no tour is selected.
	if (!tourId) {
		return time ? `${date}, ${time}` : `${date}`;
	}
	const tour = getTour(pricing, tourId);
	const inventoryType = tour?.inventoryType;
	const isFixedStart =
		inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;

	return isFixedStart ? `${date},   ${time}` : `${date}`;
};

export const getTicketDescription = booking => {
	const { seatMapInfo } = booking;
	let seatsList = '';
	const groupedSeatSelections = groupBy(seatMapInfo, 'seatSection');
	Object.keys(groupedSeatSelections).forEach(seatSection => {
		const seatInfos = groupedSeatSelections[seatSection];
		seatsList = seatsList.concat(
			capitalizeFirstLetter(seatSection),
			seatInfos
				.map(x => ''.concat(' ', x.seatRow, x.seatNumber))
				.join(','),
			'   ',
		);
	});

	return `${seatsList}`;
};

/**
 * @param booking
 * @returns string 2 Adult, 1 Child or 3 tickets
 */
export const getPeopleDescription = booking => {
	const { seatMapInfo } = booking;
	const numPeople = seatMapInfo.length;
	return `${numPeople} ${numPeople > 1 ? 'Adults' : 'Adult'}`;
};

export const filterSeatMapBySlot = ({
	availableSeatsMap,
	date,
	time,
	tourId,
}) => {
	if (availableSeatsMap && availableSeatsMap?.[date]) {
		const seatMapData = availableSeatsMap?.[date]?.data;
		return seatMapData.filter(item => {
			const hasAvailableSeats = item?.availableSeats
				? item?.availableSeats.length
				: false;
			if (time) {
				return (
					hasAvailableSeats &&
					item?.tourId === tourId &&
					item?.startTime === time
				);
			}
			return hasAvailableSeats && item?.tourId === tourId;
		});
	}
	return [];
};

export const getAvailableTourId = ({ time, date }, pricing) => {
	return pricing?.inventoryList
		.filter(x => x?.startDate === date)
		.filter(x => x?.startTime === time)?.[0]?.tourId;
};

export const getSeatDetails = ({
	availableSeatsMap,
	nPeople,
	date,
	time,
	tourId,
}) => {
	const filteredSeats = filterSeatMapBySlot({
		availableSeatsMap,
		date,
		time,
		tourId,
	})?.[0];
	if (!filteredSeats) {
		return '';
	}
	const availableSeats = filteredSeats?.availableSeats;
	const groupedRows = groupBy(availableSeats, 'rowName');
	let index = 0;
	const validRow = groupedRows.find(items => {
		const { beginIndex, maxCount } = getMaxSubarrayIncreasingByN(
			1,
			items.map(item => item?.rowNumber),
		);
		if (maxCount >= nPeople) {
			index = beginIndex;
			return true;
		}
		return false;
	});
	if (validRow) {
		return validRow
			.slice(index, index + nPeople)
			.map(item => item?.code)
			.join();
	}
	return availableSeats
		.slice(0, Math.min(nPeople, availableSeats.length))
		.map(item => item?.code)
		.join();
};

export const getStructuredSelectedSeats = seatsInfo => {
	const structuredSelectedSeats = [];
	seatsInfo.forEach(seat => {
		structuredSelectedSeats.push(seat.id);
	});
	return structuredSelectedSeats;
};

export const getGroupedSelectedSeats = seatsInfo => {
	let groupedSelectedSeats = {};
	seatsInfo.forEach(seat => {
		groupedSelectedSeats = {
			...groupedSelectedSeats,
			[seat]: 1,
		};
	});
	return groupedSelectedSeats;
};

export const getSeatSelectionInfo = seatsSelected => {
	return seatsSelected.length > 0
		? strings.formatString(
				strings.VPSM_SEATS_SELECTED[
					seatsSelected.length > 1 ? 'PLURAL' : 'SINGLE'
				],
				seatsSelected.length,
		  )
		: strings.VPSM_YOUR_SEATS;
};

export const getSeatSelectionValidationData = validationData => {
	const { invalidBookableList } = validationData;
	const invalidSeatReasonMap = {};
	invalidBookableList.forEach(invalidSeatData => {
		const bookableIds = invalidSeatData.invalidBookableIds;
		const unvalidityReason = invalidSeatData.bookableInvalidityReason;
		const priority = invalidSeatData.priority;
		bookableIds.forEach(seat => {
			if (
				!invalidSeatReasonMap[seat] ||
				invalidSeatReasonMap[seat].priority > priority
			) {
				invalidSeatReasonMap[seat] = {
					unvalidityReason,
					priority,
				};
			}
		});
	});
	return {
		seatsSelectionValidationInfo: invalidSeatReasonMap,
		isSelectedSeatsValid: invalidBookableList.length === 0,
	};
};

export const getOrderedSeatSelection = (seats, validationData) => {
	if (!validationData || (validationData && validationData.length === 0))
		return seats;
	const invalidSeats = Object.keys(validationData);
	seats.sort((x, y) => {
		if (invalidSeats.includes(x.id) && invalidSeats.includes(y.id)) {
			return 0;
		} else if (
			invalidSeats.includes(x.id) &&
			!invalidSeats.includes(y.id)
		) {
			return -1;
		} else if (
			!invalidSeats.includes(x.id) &&
			invalidSeats.includes(y.id)
		) {
			return 1;
		}
		return 0;
	});
	return seats;
};
