import { fromJS, List } from 'immutable';
import {
	BROADWAY_SHOWS_LISTS,
	CUSTOM_DIMENSIONS_KEYS,
	DAY_DATE_MONTH_FORMAT,
	DE_TIME_SUFFIX,
	FIELD_ERROR,
	FIELD_LEVEL,
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	INVENTORY_TYPE,
	PAGE_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
} from 'Constants/constants';
import {
	getAvailableInventory,
	getClientCurrency,
	getInventoriesForTuple,
	getMinPriceTag,
	getTour,
} from 'Utils/pricingUtils';
import {
	datetimeStrToTimezone,
	formatDurationToHoursMinutes,
	formatTime,
	formatUsingMoment,
	getLocalTimezone,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
	localDateTimetoMomentDate,
} from 'Utils/dateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { isAffiliate, shouldAllowBooking } from 'Utils/conciergeUtils';
import { filterSeatMapBySlot } from 'Utils/seatmapUtils';
import AMBooking from 'Models/AMBooking/booking';
import AMBookingDetails from 'Models/AMBooking/bookingDetails';
import AMPeopleProfile from 'Models/AMBooking/peopleProfile';
import AMPersonProfile from 'Models/AMBooking/personProfile';
import AMGroupProfile from 'Models/AMBooking/groupProfile';
import TimeSlot from 'Models/timeSlot';
import Availability from 'Models/availability';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { log } from 'Utils/logUtils';
import { getSmartLookUrl } from 'Utils/smartLookUtils';
import { strings } from 'Constants/strings';
import { isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils } from 'Utils/productUtils';
import VariantBookingBreakupDetails from 'Models/AMBooking/variantBookingBreakupDetails';
import VariantBookingBreakupRequest from 'Models/AMBooking/variantBookingBreakupRequest';
import {
	getFirstAvailableTimeInTourDate,
	isComboVariant,
	isSeatmap,
} from 'Utils/bookingFlowUtils';
import PaymentDetails from 'Models/AMBooking/paymentDetails';
import VariantBookingRequest from 'Models/AMBooking/variantBookingRequest';
import BookingRequestDetails from 'Models/AMBooking/bookingRequestDetails';
import CardDetails from 'Models/AMBooking/cardDetails';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import { sendVariableToDataLayer, trackPageView } from 'Utils/analytics';

export const getTotalPassengersFromBooking = booking => {
	const { selectionMap, groupSize } = booking;
	return getCustomerCount({ selectionMap, groupSize });
};

export const getCustomerCount = ({ selectionMap, groupSize }) =>
	selectionMap && selectionMap.size !== 0
		? selectionMap.valueSeq().reduce((people, total) => total + people)
		: groupSize;

export const getGuestList = ({ selectionMap, groupSize }) =>
	selectionMap && selectionMap.size !== 0
		? Object.entries(selectionMap.toJS())
				.map(([paxType, paxSelection]) =>
					Array.from(
						{ length: paxSelection },
						(_x, i) =>
							`${
								strings.CP_PERSON_TYPES[paxType]?.singular ||
								capitalizeFirstLetter(paxType)
							} ${i + 1}`,
					),
				)
				.reduce((guestList, paxList) => guestList.concat(paxList), [])
		: Array.from({ length: groupSize }, (_x, i) =>
				strings.formatString(strings.GUEST_NUMBER, i + 1),
		  );

/**
 * @param name the user field or just the name of the user field as an object
 * @returns {string} the error message for that user field
 */
export const getUserFieldErrorMessage = ({ name }) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return FIELD_ERROR.NAME;
		case FIELD_NAME.EMAIL:
			return FIELD_ERROR.EMAIL;
		case FIELD_NAME.PHONE:
			return FIELD_ERROR.PHONE;
		case FIELD_NAME.WEIGHT:
			return FIELD_ERROR.WEIGHT;
		default:
			return 'Please fill all form fields';
	}
};

/**
 * @param name add subtext to user field
 * @param isGiftCreditProduct
 * @param isSelfCreditProduct
 * @returns {string} the error message for that user field
 */
export const getUserFieldSubText = ({
	name,
	isGiftCreditProduct,
	isSelfCreditProduct,
}) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return strings.CPUD_NAME_HELPER_TEXT;
		case FIELD_NAME.EMAIL:
			return isGiftCreditProduct || isSelfCreditProduct
				? strings.GIFT_CREDIT_SECTION.USER_DETAILS.EMAIL_PLACEHOLDER
				: strings.CPUD_EMAIL_HELPER_TEXT;
		case FIELD_NAME.PHONE:
			return strings.CPUD_PHONE_HELPER_TEXT;
		default:
			return null;
	}
};

export const getScheduleInfo = (booking, pricing) => {
	let scheduleInfo = '';

	const { selectedDate, selectedTime, selectedTourId } = booking;

	const tour = getTour(pricing, selectedTourId);
	const inventory = getAvailableInventory(
		{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
		pricing,
	);
	if (!tour || !inventory) {
		return '';
	}

	const { inventoryType } = tour;
	const startTime = formatTime(inventory.get('startTime'));
	const endTime = formatTime(inventory.get('endTime'));
	const duration = formatDurationToHoursMinutes(tour.get('duration'));

	if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
		scheduleInfo = strings.formatString(strings.DBPOC_OPEN_UNTIL, endTime);
	} else if (inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION) {
		scheduleInfo = `Open between ${startTime} - ${endTime}. Your ticket is for ${duration}.`;
	} else if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
	) {
		scheduleInfo = `Open between ${startTime} - ${endTime}`;
	}
	return scheduleInfo;
};

export const getBookingId = (bookingResponse, tourId) =>
	tourId
		? bookingResponse.bookings.find(
				booking => booking.tourId === Number(tourId),
		  )?.id
		: bookingResponse.bookings[0].id;

export const getScheduleInfoList = (pricing, date) => {
	const { tours } = pricing;
	return tours
		.map(tour => tour.get('id'))
		.map(tourId => {
			const inventories = getInventoriesForTuple(
				{ date, tourId, time: null },
				pricing,
			);
			const time = inventories
				? inventories.get(0).get('startTime')
				: null;
			return {
				selectedTourId: tourId,
				selectedDate: date,
				selectedTime: time,
			};
		})
		.map(booking => getScheduleInfo(booking, pricing));
};

export const getSlotDescription = (booking, pricing, product, lang = 'en') => {
	const isDigitalExperienceProduct =
		product && isDigitalExperienceProductfromProductUtils(product);
	const { selectedDate, selectedTime, selectedTourId: tourId } = booking;
	const dateTime = localDateTimetoMomentDate(selectedDate, selectedTime);

	const date = formatUsingMoment(dateTime, DAY_DATE_MONTH_FORMAT);
	const time = formatUsingMoment(dateTime, 'LT');
	const timezoneSuffix = isDigitalExperienceProduct
		? getLocalTimezoneSuffix()
		: '';
	const tour = getTour(pricing, tourId);
	let isFixedStart;
	if (tour) {
		const { inventoryType } = tour;
		isFixedStart =
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;
	}
	const trailingTextForDE = lang === 'de' ? DE_TIME_SUFFIX : '';

	return isFixedStart
		? `${date}, ${time}${trailingTextForDE}${timezoneSuffix}`
		: `${date}`;
};

/*
	Return an object with keys:
	dateOfMonth, monthName, expandedDate, timeWithoutSeconds
*/
export const getConstructedDateTimeData = (booking, pricing) => {
	const { selectedDate, selectedTime, selectedTourId: tourId } = booking;
	const dateTime = localDateTimetoJSDate(selectedDate, selectedTime);
	const expandedDate = formatUsingMoment(dateTime, 'ddd, Do MMM, yyyy');
	let timeWithoutSeconds = formatUsingMoment(dateTime, 'LT');
	const monthName = formatUsingMoment(dateTime, 'mmm');
	const dateOfMonth = formatUsingMoment(dateTime, 'dd');

	// Handle case of embedded seat maps - if no tour selected then simple return the time.
	if (tourId) {
		const tour = getTour(pricing, tourId);
		const inventoryType = tour.get('inventoryType');
		const isFixedStart =
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;
		if (!isFixedStart) {
			// Don't show time
			timeWithoutSeconds = null;
		}
	}
	return {
		dateOfMonth,
		monthName,
		expandedDate,
		timeWithoutSeconds,
	};
};

export const getTicketDescription = (booking, pricing) => {
	const { selectedTourId: tourId } = booking;
	if (!tourId) return null;
	const tourCount = pricing.get('tours').size;
	const { variantName } = getTour(pricing, tourId);
	return tourCount > 1 ? variantName : '';
};

export const getPeopleDisplayDescription = booking => {
	const { selectionMap, groupSize } = booking;
	const selections = getPeopleSelections(booking);
	if (selectionMap && selectionMap.size > 0) {
		return selections
			.map(selection => {
				let personDisplayName = capitalizeFirstLetter(selection.type);
				if (strings.CP_PERSON_TYPES[selection.type]) {
					personDisplayName =
						(selection.number > 1
							? strings.CP_PERSON_TYPES[selection.type]?.plural
							: strings.CP_PERSON_TYPES[selection.type]
									?.singular) ||
						capitalizeFirstLetter(selection.type);
				}
				return `${selection.number} ${personDisplayName}`;
			})
			.join(', ');
	} else if (groupSize > 0) {
		return selections
			.map(
				selection =>
					`${selection.number} ${capitalizeFirstLetter(
						selection.type,
					)}`,
			)
			.join(', ');
	}
	return '';
};

/**
 * @param booking
 * @returns string 2 Adult, 1 Child or 3 tickets
 */
export const getPeopleDescription = booking => {
	const selections = getPeopleSelections(booking);
	const selectionAsStringArray = selections.map(sel => {
		const { number, type } = sel;
		return `${number} ${capitalizeFirstLetter(type)}`;
	});
	return selectionAsStringArray.join(', ');
};

/**
 * @param booking
 * returns {Object} {nos: [2, 1], types: ['ADULT', 'CHILD']} or {nos: [3], types: ['Tickets']}
 */
export const getPeopleSelections = booking => {
	const { selectionMap, groupSize, comboSelections } = booking;
	const selections = [];
	if (selectionMap?.size > 0) {
		// PROFILE_TYPE = PERSON
		for (const selection of selectionMap.entrySeq()) {
			const type = selection[0];
			const number = selection[1];
			if (number > 0) {
				selections.push({ number, type });
			}
		}
	} else if (comboSelections?.size > 0) {
		comboSelections.valueSeq().forEach(comboSelectionMap => {
			const { tourSelectionMap, tourGroupSize } = comboSelectionMap;
			if (tourSelectionMap?.size > 0) {
				tourSelectionMap?.entrySeq()?.forEach(selection => {
					const type = selection[0];
					const number = selection[1];
					if (number > 0) {
						selections.push({ number, type });
					}
				});
			} else if (tourGroupSize > 0) {
				const type = tourGroupSize > 1 ? 'Tickets' : 'Ticket';
				selections.push({ number: tourGroupSize, type });
			}
		});
	} else if (groupSize > 0) {
		// PROFILE_TYPE = GROUP
		const type = groupSize > 1 ? 'Tickets' : 'Ticket';
		selections.push({ number: groupSize, type });
	}

	return selections;
};

/**
 * @param pricing
 * @param booking
 * @param priceProfile
 * @returns {Array} [{number: 2, type: ADULT, price: 80.50},...] or [{number: 3, type: Tickets, price: 200}]
 */
export const getPricesWithSelections = (pricing, booking, priceProfile) => {
	let pricesWithSelections = [];
	if (!priceProfile) return pricesWithSelections;
	const { type, persons, groups } = priceProfile;
	const inventory = getSelectedInventory(pricing, booking);
	const { originalPriceProfileId } = inventory;
	const selections = getPeopleSelections(booking);

	const getPerson = personType =>
		persons.find(person => person.get('type') === personType);

	if (type === PROFILE_TYPE.PER_PERSON) {
		pricesWithSelections = selections.map(selection => {
			const person = getPerson(selection.type);
			const price = person?.get('price');
			const displayName = person?.get('displayName');
			const originalProfilePersons = pricing.getIn([
				'priceProfileMap',
				String(originalPriceProfileId),
				'persons',
			]);
			const originalPricingObject = originalProfilePersons.find(
				object => {
					return person?.get('type') === object.get('type');
				},
			);

			return {
				number: selection.number,
				type: selection.type,
				price,
				originalPrice: originalPricingObject?.get('price'),
				displayName:
					(Number(selection.number) > 1
						? strings.CP_PERSON_TYPES[selection.type]?.plural
						: strings.CP_PERSON_TYPES[selection.type]?.singular) ||
					displayName,
			};
		});
	} else {
		const numPeople = selections[0].number;
		const originalProfileGroups = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'groups',
		]);

		const originalPrice = originalProfileGroups
			.filter(item => item.get('people') === numPeople)
			.getIn([0, 'price']);
		const groupForNumPeople = getGroupForNumPeople(groups, numPeople);

		pricesWithSelections = [
			{
				number: numPeople,
				type: selections[0].type,
				originalPrice,
				price: groupForNumPeople.get('price'),
			},
		];
	}

	return pricesWithSelections;
};

export const getGroupForNumPeople = (groups, numPeople) => {
	// reverse-sorting w.r.t. size of group
	const sortedPriceProfile = groups.sort(
		(a, b) => a.get('people') - b.get('people'),
	);

	let groupForNumPeople = sortedPriceProfile.last();
	for (const group of sortedPriceProfile) {
		if (group.get('people') >= numPeople) {
			groupForNumPeople = group;
			break;
		}
	}

	return groupForNumPeople;
};

export const getSelectedInventory = (pricing, booking) => {
	const {
		selectedTourId: tourId,
		selectedDate: date,
		selectedTime: time,
	} = booking;
	return getAvailableInventory({ date, time, tourId }, pricing);
};

export const getPriceProfile = (pricing, booking) => {
	const inventory = getSelectedInventory(pricing, booking);
	if (inventory) {
		return inventory.get('finalPriceProfile');
	}
	const { seatmapEmbeddedUrl } = pricing;
	const { seatMapInfo } = booking;
	if (seatmapEmbeddedUrl && seatMapInfo) {
		log('seatMapInfo', seatMapInfo);
		return seatMapInfo.map(info =>
			fromJS({
				type: PROFILE_TYPE.PER_PERSON,
				hid: 0,
				persons: {
					type: 'ADULT',
					price: info.price,
					ageFrom: 5,
				},
			}),
		);
	}
	return null;
};

export const getNetPricePayable = ({
	pricing,
	booking,
	deductPromoCodeDiscount = true,
	walletCredits = 0,
}) => {
	const priceProfile = getPriceProfile(pricing, booking);

	const selections = getPeopleSelections(booking);
	let totalPrice = getTotalPriceForProfile(priceProfile, selections);

	const promoDiscount = booking.getIn(['promoObject', 'promoCodeDiscount']);
	if (deductPromoCodeDiscount && promoDiscount) {
		totalPrice -= promoDiscount;
	}
	totalPrice = Math.max(totalPrice - walletCredits, 0);

	return totalPrice;
};

export const getTotalPriceForProfile = (priceProfile, selections) => {
	const pricesWithSelections = getPricesWithSelections(
		priceProfile,
		selections,
	);

	const { type } = priceProfile;
	let totalPrice = 0;
	if (type === PROFILE_TYPE.PER_PERSON) {
		totalPrice = pricesWithSelections
			.map(priceWithSelection => {
				const { price, number } = priceWithSelection;
				return number * price;
			})
			.reduce((total, curr) => total + curr, 0);
	} else {
		totalPrice = pricesWithSelections[0].price;
	}

	return totalPrice;
};

/**
 * @param personType
 * @param selectionMap stored in Booking
 * @returns Number corresponding to the personType in the map.
 */
export const getSelectedNumberFromMap = (personType, selectionMap) => {
	if (personType && selectionMap) {
		return selectionMap.get(personType.toUpperCase());
	}
	return null;
};

export const getAMPersonProfile = selection => {
	return new AMPersonProfile(
		fromJS({
			type: selection[0],
			people: selection[1],
		}),
	);
};

export const getAMGroupProfile = groupSize => {
	return new AMGroupProfile(
		fromJS({
			people: groupSize,
		}),
	);
};

export const getAMPeopleProfile = ({ selectionMap, groupSize }) => {
	const type =
		groupSize > 0 ? PROFILE_TYPE.PER_GROUP : PROFILE_TYPE.PER_PERSON;
	const groupProfile = getAMGroupProfile(groupSize);
	const personProfiles = selectionMap
		?.entrySeq()
		.filter(x => x[1] > 0)
		.map(x => getAMPersonProfile(x));
	return new AMPeopleProfile(
		fromJS({
			type,
			personProfiles,
			groupProfile,
		}),
	);
};

export const getAMCustomerUser = ({ booking }) => {
	const keyValueUserDetails = [];
	booking.get('userFields').forEach((user, index) => {
		const singleUserFields = [];
		user.forEach(field => {
			if (!field) return;
			const fieldObj = {
				tourUserFieldId: field.get('id'),
				tourUserFieldType: field.get('name'),
				tourUserCustomFieldType: field.get('customFieldType'),
				customerNumber: index + 1,
				name: field.get('displayName'),
				value: field.get('value'),
				required: field.get('required'),
			};
			singleUserFields.push(fieldObj);
		});
		if (singleUserFields.length) {
			keyValueUserDetails.push(singleUserFields);
		}
	});
	return fromJS(keyValueUserDetails);
};

export const getTourUserDetails = ({ booking, tourId }) => {
	const keyValueUserDetails = [];
	const tourUserFields = getTourSelectionState(booking, tourId)?.get(
		'tourUserFields',
	);
	tourUserFields.forEach((user, index) => {
		const singleUserFields = [];
		user.forEach(field => {
			if (!field) return;
			const fieldObj = {
				tourUserFieldId: field.get('id'),
				tourUserFieldType: field.get('name'),
				tourUserCustomFieldType: field.get('customFieldType'),
				customerNumber: index + 1,
				name: field.get('displayName'),
				value: field.get('value'),
				required: field.get('required'),
			};
			singleUserFields.push(fieldObj);
		});
		if (singleUserFields.length) {
			keyValueUserDetails.push(singleUserFields);
		}
	});
	return fromJS(keyValueUserDetails);
};

export const updateBookingDateTimezone = bookingDetails => {
	const { booking, originalTimezone, targetTimezone } = bookingDetails;
	const {
		selectedDate: viewSelectedDate,
		selectedTime: viewSelectedTime,
	} = booking;
	const { date: selectedDate, time: selectedTime } = datetimeStrToTimezone({
		dateStr: viewSelectedDate,
		timeStr: viewSelectedTime,
		originalTimezone: originalTimezone || getLocalTimezone(),
		targetTimezone,
	});
	return booking.update(oldBooking =>
		oldBooking
			.set('selectedTime', selectedTime)
			.set('selectedDate', selectedDate),
	);
};

export const getBookingDetails = ({
	pricing,
	booking,
	applyingPromo = true,
	comment,
}) => {
	const {
		id,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		groupSize,
		promoObject,
		seatMapInfo,
		itineraryComment,
	} = booking;
	const appliedPromoCode =
		applyingPromo && promoObject && promoObject.get('isApplied')
			? promoObject.get('appliedPromoCode')
			: null;
	const couponCode =
		applyingPromo && promoObject
			? promoObject.get('promoCode')
			: appliedPromoCode;
	const peopleProfile = getAMPeopleProfile({
		selectionMap,
		groupSize,
		seatMapInfo,
	});
	const inventory = getAvailableInventory(
		{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
		pricing,
	);
	const calipsoPriceProfileHid =
		inventory && inventory.getIn(['finalPriceProfile', 'hid']);
	const filteredTour = pricing
		.get('tours')
		.filter(tour => tour.get('id') === selectedTourId);
	const tourHid = filteredTour.getIn([0, 'hid']);
	const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
	const clientLanguage = booking.get('language');
	const clientTimezone = getLocalTimezone();
	const clientCurrency = getClientCurrency(pricing);
	const billableValue = getBreakupObject(booking)?.getIn([
		'billablePrice',
		'value',
	]);

	return new AMBookingDetails(
		fromJS({
			comment: `${getSmartLookUrl() || ''} ${comment}`,
			inventoryDate: selectedDate,
			inventoryTime: selectedTime,
			calipsoPriceProfileHid,
			tourGroupId: id,
			tourId: selectedTourId,
			tourHid,
			peopleProfile,
			pricePayable,
			seatInfos: seatMapInfo,
			clientCurrency,
			clientLanguage,
			billableValue,
			itineraryComment,
			clientTimezone,
		}),
	);
};

export const getBreakupRequest = ({
	pricing,
	booking,
	applyingPromo = true,
	comment,
}) => {
	const {
		id,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		groupSize,
		promoObject,
		seatMapInfo,
		itineraryComment,
		language: clientLanguage,
		selectedVariantId,
	} = booking;
	const appliedPromoCode =
		applyingPromo && promoObject && promoObject.get('isApplied')
			? promoObject.get('appliedPromoCode')
			: null;
	const couponCode =
		applyingPromo && promoObject
			? promoObject.get('promoCode')
			: appliedPromoCode;
	const peopleProfile = getAMPeopleProfile({
		selectionMap,
		groupSize,
		seatMapInfo,
	});
	const inventory = getAvailableInventory(
		{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
		pricing,
	);
	const calipsoPriceProfileHid =
		inventory && inventory.getIn(['finalPriceProfile', 'hid']);
	const filteredTour = pricing
		.get('tours')
		.filter(tour => tour.get('id') === selectedTourId);
	const tourHid = filteredTour.getIn([0, 'hid']);
	const time = getFirstAvailableTimeInTourDate(
		pricing,
		selectedTourId,
		selectedDate,
		selectedTime,
	);
	const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
	const clientTimezone = getLocalTimezone();
	const clientCurrency = getClientCurrency(pricing);
	const billableValue = getBreakupObject(booking)?.getIn([
		'billablePrice',
		'value',
	]);
	const bookingDetails = new AMBookingDetails(
		fromJS({
			comment: `${getSmartLookUrl() || ''} ${comment}`,
			inventoryDate: selectedDate,
			inventoryTime: time,
			calipsoPriceProfileHid,
			tourGroupId: id,
			tourId: selectedTourId,
			tourHid,
			peopleProfile,
			pricePayable,
			seatInfos: seatMapInfo,
			clientLanguage,
			billableValue,
			itineraryComment,
			clientTimezone,
		}),
	);

	const variantBookingBreakupDetails = new VariantBookingBreakupDetails(
		fromJS({
			bookingDetailsList: [bookingDetails],
			productId: Number(id),
			variantId: Number(selectedVariantId),
		}),
	);

	return new VariantBookingBreakupRequest(
		fromJS({
			variantBookingBreakupRequestList: [variantBookingBreakupDetails],
			clientCurrency,
			couponCode,
		}),
	);
};

export const getComboBreakupRequest = ({
	pricing,
	booking,
	applyingPromo = true,
	comment,
}) => {
	const {
		id,
		promoObject,
		seatMapInfo,
		itineraryComment,
		language: clientLanguage,
		selectedVariantId,
		comboSelections,
	} = booking;
	const { tourIds } = pricing;
	const clientCurrency = getClientCurrency(pricing);
	const appliedPromoCode =
		applyingPromo && promoObject?.get('isApplied')
			? promoObject.get('appliedPromoCode')
			: '';
	const couponCode =
		applyingPromo && promoObject
			? promoObject.get('promoCode')
			: appliedPromoCode;

	const hasEmptySelections = tourIds.some(tourId => {
		const tourSelections = comboSelections?.get(String(tourId));

		if (!tourSelections) return true;

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = tourSelections;

		return (
			!selectedTourDate ||
			!selectedTourTime ||
			!(tourSelectionMap || tourGroupSize)
		);
	});

	if (hasEmptySelections) return null;

	const bookingDetails = tourIds.map(tourId => {
		const tourSelections = comboSelections?.get(String(tourId));

		if (!tourSelections) return {};

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = tourSelections;

		const peopleProfile = getAMPeopleProfile({
			selectionMap: tourSelectionMap,
			groupSize: tourGroupSize,
		});
		const inventory = getAvailableInventory(
			{ date: selectedTourDate, time: selectedTourTime, tourId },
			pricing,
		);
		const time = getFirstAvailableTimeInTourDate(
			pricing,
			tourId,
			selectedTourDate,
			selectedTourTime,
		);
		const calipsoPriceProfileHid = inventory?.getIn([
			'finalPriceProfile',
			'hid',
		]);
		const filteredTour = pricing
			.get('tours')
			.filter(tour => tour.get('id') === tourId);
		const tourHid = filteredTour.getIn([0, 'hid']);
		const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
		const clientTimezone = getLocalTimezone();
		const billableValue = booking.getIn([
			'breakup',
			'billablePrice',
			'value',
		]);

		return new AMBookingDetails(
			fromJS({
				comment: `${getSmartLookUrl() || ''} ${comment}`,
				inventoryDate: selectedTourDate,
				inventoryTime: time,
				calipsoPriceProfileHid,
				tourGroupId: id,
				tourId,
				tourHid,
				peopleProfile,
				pricePayable,
				seatInfos: seatMapInfo,
				clientLanguage,
				billableValue,
				itineraryComment,
				clientTimezone,
			}),
		);
	});

	const variantBookingBreakupDetails = new VariantBookingBreakupDetails(
		fromJS({
			bookingDetailsList: bookingDetails,
			productId: Number(id),
			variantId: Number(selectedVariantId),
		}),
	);

	return new VariantBookingBreakupRequest(
		fromJS({
			variantBookingBreakupRequestList: [variantBookingBreakupDetails],
			clientCurrency,
			couponCode,
		}),
	);
};

export const getBookingData = ({
	pricing,
	booking,
	paymentInfo,
	comment,
	affiliateMetadata,
	paymentGateway,
	paymentMethod,
	externalPaymentSourceInfo,
}) => {
	const {
		id,
		selectedVariantId,
		comboSelections,
		itineraryComment,
		seatMapInfo,
		language,
	} = booking;
	const { tourIds } = pricing;
	const clientCurrency = getClientCurrency(pricing);
	const couponCode = getAppliedPromoCode(booking);
	let bookingRequestList;
	if (isComboVariant(pricing, selectedVariantId)) {
		bookingRequestList = tourIds.map(tourId => {
			const tourSelections = comboSelections?.get(String(tourId));

			if (!tourSelections) return {};

			const {
				selectedTourDate,
				selectedTourTime,
				tourSelectionMap,
				tourGroupSize,
			} = tourSelections;
			const peopleProfile = getAMPeopleProfile({
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			});
			const inventory = getAvailableInventory(
				{ date: selectedTourDate, time: selectedTourTime, tourId },
				pricing,
			);
			const time = getFirstAvailableTimeInTourDate(
				pricing,
				tourId,
				selectedTourDate,
				selectedTourTime,
			);
			const calipsoPriceProfileHid =
				inventory && inventory.getIn(['finalPriceProfile', 'hid']);
			const filteredTour = pricing
				.get('tours')
				.filter(tour => tour.get('id') === tourId);
			const tourHid = filteredTour.getIn([0, 'hid']);
			const pricePayable = Number(
				getPricePayable(getBreakupObject(booking)),
			);
			const clientTimezone = getLocalTimezone();
			const billableValue = booking.getIn([
				'breakup',
				'billablePrice',
				'value',
			]);
			const listBookingUserFields = getTourUserDetails({
				booking,
				tourId,
			});
			const bookingDetails = new AMBookingDetails(
				fromJS({
					comment: `${getSmartLookUrl() || ''} ${comment}`,
					inventoryDate: selectedTourDate,
					inventoryTime: time,
					calipsoPriceProfileHid,
					tourGroupId: id,
					tourId,
					tourHid,
					peopleProfile,
					pricePayable,
					seatInfos: seatMapInfo,
					clientCurrency,
					clientLanguage: language,
					billableValue,
					itineraryComment,
					clientTimezone,
				}),
			);

			return new BookingRequestDetails(
				fromJS({
					bookingDetails,
					listBookingUserFields,
				}),
			);
		});
	} else {
		const getDetails = isSeatmap(pricing)
			? getSeatmapBookingDetails
			: getBookingDetails;
		const bookingDetails = getDetails({
			pricing,
			booking,
			comment,
			applyingPromo: true,
		});
		const listBookingUserFields = getAMCustomerUser({
			booking,
		});
		const bookingRequest = new BookingRequestDetails(
			fromJS({
				bookingDetails,
				listBookingUserFields,
			}),
		);
		bookingRequestList = [bookingRequest];
	}
	const variantBookingRequest = new VariantBookingRequest(
		fromJS({
			bookingRequestList,
			productId: Number(id),
			variantId: Number(selectedVariantId),
		}),
	);
	const cardDetails =
		paymentMethod === PAYMENT_METHOD.CARD
			? new CardDetails(fromJS(paymentInfo))
			: null;
	const paymentDetails = new PaymentDetails(
		fromJS({
			cardDetails,
			paymentGateway,
			paymentMethod,
			usingHeadoutWalletPay: true,
			couponCode,
			externalPaymentSourceInfo,
		}),
	);

	return new AMBooking(
		fromJS({
			variantBookingRequestList: [variantBookingRequest],
			paymentDetails,
			affiliateMetadata,
			clientCurrency,
			clientLanguage: language,
		}),
	);
};

export const getTimeSlot = (pricing, tourDetails, availableSeatsMap) => {
	const { date, time, tourId } = tourDetails;
	const { priceProfileMap, currency } = pricing;
	const inventories = getInventoriesForTuple({ date, time, tourId }, pricing);
	if (!inventories) return null;

	const availability = getCombinedAvailability(
		inventories,
		availableSeatsMap,
	);
	const priceTag = getMinPriceTag(inventories, priceProfileMap, currency);
	return new TimeSlot(fromJS({ time, priceTag, availability }));
};

export const getCombinedAvailability = (inventories, availableSeatsMap) => {
	if (!inventories) return new Availability(true, 0);
	const combineAvailability = (combined, cur) => {
		const {
			isLimited: isCombinedLimited,
			seatsLeft: combinedSeatsLeft,
		} = combined;
		const { isLimited: isCurLimited, seatsLeft: curSeatsLeft } = cur;
		return {
			isLimited: isCombinedLimited && isCurLimited,
			seatsLeft: combinedSeatsLeft + curSeatsLeft,
		};
	};

	const availabilityAsJSObj = inventories
		.map(inv => {
			const {
				availability,
				startDate: date,
				startTime: time,
				tourId,
			} = inv;
			const filteredSeatMapData = filterSeatMapBySlot({
				availableSeatsMap,
				date,
				time,
				tourId,
			});
			let { remaining } = inv;
			if (filteredSeatMapData.size) {
				remaining = filteredSeatMapData.get(0).get('availableSeats')
					.size;
			}
			// possible values of availability are UNLIMITED, LIMITED, CLOSED
			const isLimited = availability !== 'UNLIMITED';
			return { isLimited, seatsLeft: isLimited ? remaining : 0 };
		})
		.reduce(combineAvailability, { isLimited: true, seatsLeft: 0 });
	return new Availability(availabilityAsJSObj);
};

export const getFreshUserFieldsArray = ({
	pricing,
	tourId,
	selectionMap,
	groupSize,
}) => {
	const tours = pricing.get('tours').toJS();
	const tour = tours.find(tour => tour.id === Number(tourId)) || tours[0];
	const customerCount = getCustomerCount({
		selectionMap,
		groupSize,
	});
	const userFields = tour.userFields;
	const primaryCustomerFields = [];
	const allCustomerFields = [];
	const guestList = getGuestList({ selectionMap, groupSize });

	userFields.forEach((field, i) => {
		const fieldStruct = JSON.parse(JSON.stringify(field));
		fieldStruct.edited = false;

		// level
		if (field.level === FIELD_LEVEL.PRIMARY_CUSTOMER) {
			primaryCustomerFields.push(fieldStruct);
		} else {
			// ALL_CUSTOMER
			allCustomerFields.push(fieldStruct);
			primaryCustomerFields.push(fieldStruct);
		}
	});

	let customerArrayWithFields;
	if (customerCount > 0 && allCustomerFields.length > 0) {
		customerArrayWithFields = guestList
			?.slice(1)
			.map(() => JSON.parse(JSON.stringify(allCustomerFields)));
	}

	let userFieldsArray = [];
	[primaryCustomerFields[1], primaryCustomerFields[2]] = [
		primaryCustomerFields[2],
		primaryCustomerFields[1],
	];
	userFieldsArray.push(primaryCustomerFields);
	if (allCustomerFields.length > 0 && customerCount > 0) {
		userFieldsArray = userFieldsArray.concat(customerArrayWithFields);
	}

	return fromJS(userFieldsArray);
};

export const getUserFieldsArray = ({
	pricing,
	tourId,
	oldUserFields,
	selectionMap,
	groupSize,
}) => {
	if (!oldUserFields) {
		return getFreshUserFieldsArray({
			pricing,
			tourId,
			selectionMap,
			groupSize,
		});
	}

	const oldTourId = oldUserFields.getIn([0, 0, 'tourId']);
	if (Number(oldTourId) !== Number(tourId)) {
		return getFreshUserFieldsArray({
			pricing,
			tourId,
			selectionMap,
			groupSize,
		});
	}

	let newUserFields = oldUserFields;
	const customerCount = getCustomerCount({
		selectionMap,
		groupSize,
	});
	// in this case just add or remove entries, take care of 0 customerCount
	if (customerCount === 0) {
		// keep only primary user
		newUserFields = oldUserFields.take(1);
	} else if (oldUserFields.size === 1) {
		if (customerCount > 1) {
			const tempUserFields = getFreshUserFieldsArray({
				pricing,
				tourId,
				selectionMap,
				groupSize,
			});
			newUserFields = tempUserFields
				.slice(1)
				.unshift(oldUserFields.first());
			return newUserFields;
		}
		return oldUserFields;
	} else if (customerCount > oldUserFields.size) {
		const tempUserFields = getFreshUserFieldsArray({
			pricing,
			tourId,
			selectionMap,
			groupSize,
		});
		const endOfOldUserFields = tempUserFields.slice(oldUserFields.size);
		newUserFields = new List().concat(oldUserFields);
		newUserFields = newUserFields.concat(endOfOldUserFields);
		return newUserFields;
	} else if (customerCount < oldUserFields.size) {
		newUserFields = oldUserFields.slice(0, customerCount);
	}
	return newUserFields;
};

// Wallet credits a user has.
export const getWalletCredits = user => {
	if (!user) return 0;
	const { walletCredits, walletToBaseCurrencyConversionRate } = user;
	if (walletToBaseCurrencyConversionRate) {
		return walletCredits * walletToBaseCurrencyConversionRate;
	}
	return walletCredits;
};

export const isOnRequest = (pricing, booking, cookies) => {
	return isAffiliate(cookies) && !shouldAllowBooking(pricing, booking);
};

/* Returns value in email field from custom fields.
 * WARNING: Algo is O(N)
 */
export const getUserEmailFromUserFields = ({ userFields }) => {
	const emailIndex = userFields
		?.get(0)
		?.findIndex(field => field.get('name') === FIELD_NAME.EMAIL);
	// If field is not found, index will be -1. Return null in that case.
	return emailIndex !== -1
		? userFields?.getIn([0, emailIndex, 'value'])
		: null;
};

/* Returns value in name field from custom fields.
 * WARNING: Algo is O(N)
 */
export const getNameFromUserFields = ({ userFields }) => {
	const nameIndex = userFields
		.get(0)
		.findIndex(field => field.get('name') === FIELD_NAME.NAME);
	return nameIndex !== -1 ? userFields?.getIn([0, nameIndex, 'value']) : null;
};

/* Returns value in phone field from custom fields.
 * WARNING: Algo is O(N)
 */
export const getPhoneNumberFromUserFields = ({ userFields }) => {
	const phoneIndex = userFields
		.get(0)
		.findIndex(field => field.get('name') === FIELD_NAME.PHONE);
	return phoneIndex !== -1
		? userFields.getIn([0, phoneIndex, 'value'])
		: null;
};

export const getGifteeEmailFromUserFields = ({ userFields }) => {
	const emailIndex = userFields
		.get(0)
		.findIndex(
			field => field.get('displayName') === GIFT_CARD_USER_FIELDS.EMAIL,
		);
	return emailIndex !== -1
		? userFields.getIn([0, emailIndex, 'value'])
		: null;
};

export const getCustomerEmail = (user, booking) => {
	if (user) {
		const { email } = user;
		return email;
	}
	const { userFields } = booking;
	return getUserEmailFromUserFields({ userFields });
};

export const getUserFieldIndex = (userFields, fieldName) => {
	return userFields.first().findIndex(item => item.get('name') === fieldName);
};

export const getPaxCount = selectionMap => {
	let paxCount = 0;
	selectionMap.forEach(value => {
		paxCount += value;
	});
	return paxCount;
};

export const getMicroauthDetails = booking => {
	return booking.getIn(['microauth', 'microauthDetails']);
};

export const getMicroauthVerificationStatus = booking => {
	return booking.getIn(['microauth', 'microauthVerificationStatus']);
};

export const getBookingStage = booking => {
	return booking.get('stage');
};

export const getGiftCreditsUserField = userFields => {
	const userFieldsArray = userFields.get(0).toJS();
	const primaryUserDetails = userFieldsArray.splice(0, 3);
	[userFieldsArray[0], userFieldsArray[1]] = [
		userFieldsArray[1],
		userFieldsArray[0],
	];
	const rearrangedUserFieldsArray = userFieldsArray.concat(
		primaryUserDetails,
	);
	const emptyArray = [];
	emptyArray.push(rearrangedUserFieldsArray);
	return fromJS(emptyArray);
};

export const getGiftCreditsUserFieldIndexes = () => {
	const indexArray = [...Array(6).keys()];
	const primaryUserDetailsIndex = indexArray.splice(0, 3);
	[indexArray[0], indexArray[1]] = [indexArray[1], indexArray[0]];
	return indexArray.concat(primaryUserDetailsIndex);
};

export const getAddressLine = startPoint => {
	let { addressLine1: address } = startPoint;
	const {
		addressLine2,
		cityName,
		postalCode,
		state,
		countryCode,
	} = startPoint;
	const addressArray = [];
	addressArray.push(addressLine2, cityName, postalCode, state, countryCode);
	addressArray.forEach(item => {
		address = item ? `${address}, ${item}` : address;
	});
	return address;
};

export const isUserFieldsPresent = booking => booking.has('userFields');

export const isBroadwayShow = id => {
	return BROADWAY_SHOWS_LISTS.includes(id);
};

export const UNKNOWN_ERROR =
	'Oops! Some error occurred. Try reloading the page.';

export const getTourSelectionState = (booking, tourId) =>
	booking?.get('comboSelections')?.get(String(tourId));

export const getTourUserFields = (booking, tourId) =>
	getTourSelectionState(booking, tourId)?.get('tourUserFields');

export const getCommonTourUserFields = booking =>
	booking?.get('comboSelections')?.valueSeq()?.get(0)?.get('tourUserFields');

/**
 * @param flowType
 * @param price
 * @param currencyCode
 * @param hasCurrencyParam: boolean
 * @returns triggers the event for select page.
 */
export const selectPageEvents = (
	flowType,
	price,
	currencyCode,
	hasCurrencyParam,
	toursCount,
) => {
	if (!hasCurrencyParam) {
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
			value: currencyCode,
		});
	}

	trackPageView({
		pageType: PAGE_TYPE.SELECT,
		'Flow Type': flowType,
		[CUSTOM_DIMENSIONS_KEYS.FB_PIXEL_VALUE]: price,
		[CUSTOM_DIMENSIONS_KEYS.FB_PIXEL_CURRENCY]: currencyCode,
		[CUSTOM_DIMENSIONS_KEYS.NO_OF_TOUS]: toursCount,
	});
};

export const getPrimaryUserTraitsFromBooking = ({ booking, isCombo }) => {
	if (!booking) return null;
	let userFields;
	if (isCombo) {
		userFields = getCommonTourUserFields(booking);
	} else {
		userFields = booking.get('userFields');
	}
	const jsUserFields = userFields.toJS()?.[0];
	return jsUserFields.reduce((acc, field) => {
		if (field['level'] === FIELD_LEVEL.PRIMARY_CUSTOMER)
			return { ...acc, [field['name'].toLowerCase()]: field['value'] };
		return acc;
	}, {});
};
