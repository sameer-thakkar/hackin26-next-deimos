import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';
import {
	ANALYTICS_FLOW_TYPE,
	AVAILABILITY_TYPE,
	BOOKING_FLOW_TYPE,
	DAY_MONTH_DATE_YEAR_FORMAT,
	DE_TIME_SUFFIX,
	FIELD_ERROR,
	FIELD_LEVEL,
	FIELD_NAME,
	FINGERPRINT_PUBLIC_API_KEY,
	INVENTORY_TYPE,
	PAGE_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	QUERY_PARAM,
	RESERVATION_SESSION_STORAGE_KEY,
	THREE_DS_REDIRECT_TYPE,
	VALIDITY_TYPES,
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
import {
	filterSeatMapBySlot,
	getSeatmapBookingDetails,
} from 'Utils/seatmapUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { log } from 'Utils/logUtils';
import { strings } from 'Constants/strings';
import { isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils } from 'Utils/productUtils';
import {
	getFirstAvailableTimeAcrossTours,
	getFirstAvailableTimeInTourDate,
	isComboVariant,
	isSeatmap,
} from 'Utils/bookingFlowUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import { sendVariableToDataLayer, trackPageView } from 'Utils/analytics';
import { isWhatsAppUser } from 'Utils/gen';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { getSmartLookUrl } from './smartLookUtils';
import { getClarityUrl } from './clarityUtils';
import {
	isReservationFlow,
	isReservedSessionExpired,
} from 'Utils/reserveUtils';
import { read } from 'Utils/sessionStoreUtil';

export const getTotalPassengersFromBooking = booking => {
	const { selectionMap, groupSize } = booking;
	return getCustomerCount({ selectionMap, groupSize });
};

export const getCustomerCount = ({ selectionMap, groupSize }) =>
	selectionMap && Object.keys(selectionMap).length !== 0
		? Object.values(selectionMap).reduce((people, total) => total + people)
		: groupSize;

export const getGuestList = ({ selectionMap, groupSize }) =>
	selectionMap && selectionMap.length !== 0
		? Object.entries(selectionMap)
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
 * @returns {string} the error message for that user field
 */
export const getUserFieldSubText = ({ name, userCountryCode }) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return strings.CPUD_NAME_HELPER_TEXT;
		case FIELD_NAME.EMAIL:
			return strings.CPUD_EMAIL_HELPER_TEXT;
		case FIELD_NAME.PHONE:
			return isWhatsAppUser(userCountryCode)
				? strings.PHONE_HELPER_TEXT.WHATSAPP
				: strings.PHONE_HELPER_TEXT.DEFAULT;
		default:
			return '';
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
	const startTime = formatTime(inventory?.startTime);
	const endTime = formatTime(inventory?.endTime);
	const duration = formatDurationToHoursMinutes(tour?.duration);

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
		.map(tour => tour?.id)
		.map(tourId => {
			const inventories = getInventoriesForTuple(
				{ date, tourId, time: null },
				pricing,
			);
			const time = inventories ? inventories?.[0]?.startTime : null;
			return {
				selectedTourId: tourId,
				selectedDate: date,
				selectedTime: time,
			};
		})
		.map(booking => getScheduleInfo(booking, pricing));
};

export const getSelectSlotDateTimeString = (
	booking,
	pricing,
	product,
	lang = 'en',
	displayTime = true,
) => {
	const { date, time } = getSelectSlotDateTime(
		booking,
		pricing,
		product,
		lang,
	);

	return time && displayTime ? `${date}, ${time}` : `${date}`;
};

export const getSelectSlotDateTime = (
	booking,
	pricing,
	product,
	lang = 'en',
) => {
	const isDigitalExperienceProduct =
		product && isDigitalExperienceProductfromProductUtils(product);
	const { selectedDate, selectedTime, selectedTourId: tourId } = booking;
	const dateTime = localDateTimetoMomentDate(selectedDate, selectedTime);

	const date = formatUsingMoment(dateTime, DAY_MONTH_DATE_YEAR_FORMAT);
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

	return {
		time: isFixedStart
			? `${time}${trailingTextForDE}${timezoneSuffix}`
			: null,
		date: date,
		showTime: isFixedStart,
	};
};

export const isFixedStart = tour => {
	const { inventoryType } = tour;
	return (
		inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
	);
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
		const inventoryType = tour?.inventoryType;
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
	const tourCount = pricing?.tours.length;
	const { variantName } = getTour(pricing, tourId);
	return tourCount > 1 ? variantName : '';
};

export const getPeopleDisplayDescription = booking => {
	const { selectionMap, groupSize } = booking;
	const selections = getPeopleSelections(booking);
	if (selectionMap && Object.entries(selectionMap).length > 0) {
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
	if (selectionMap && Object.keys(selectionMap)?.length > 0) {
		// PROFILE_TYPE = PERSON
		for (const selection of Object.entries(selectionMap)) {
			const type = selection[0];
			const number = selection[1];
			if (number > 0) {
				selections.push({ number, type });
			}
		}
	} else if (comboSelections && Object.keys(comboSelections)?.length > 0) {
		Object.values(comboSelections).forEach(comboSelectionMap => {
			const { tourSelectionMap, tourGroupSize } = comboSelectionMap;
			if (tourSelectionMap?.length > 0) {
				Object.entries(tourSelectionMap)?.forEach(selection => {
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
	// TODO: Check the implementation here.
	let pricesWithSelections = [];
	if (!priceProfile) return pricesWithSelections;
	const { priceProfileType, persons, groups } = priceProfile;
	const selections = getPeopleSelections(booking);

	const getPerson = personType =>
		persons.find(person => person?.type === personType);

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		pricesWithSelections = selections.map(selection => {
			const person = getPerson(selection.type);
			const { listingPrice, displayName, retailPrice } = person ?? {};

			return {
				number: selection.number,
				type: selection.type,
				price: listingPrice,
				originalPrice: retailPrice,
				displayName:
					(Number(selection.number) > 1
						? strings.CP_PERSON_TYPES[selection.type]?.plural
						: strings.CP_PERSON_TYPES[selection.type]?.singular) ||
					displayName,
			};
		});
	} else {
		const numPeople = selections[0].number;

		const { listingPrice, retailPrice } =
			getGroupForNumPeople(groups, numPeople) ?? {};

		pricesWithSelections = [
			{
				number: numPeople,
				type: selections[0].type,
				originalPrice: retailPrice,
				price: listingPrice,
			},
		];
	}

	return pricesWithSelections;
};

export const getGroupForNumPeople = (groups, numPeople) => {
	// reverse-sorting w.r.t. size of group
	const sortedPriceProfile = groups.sort((a, b) => a?.people - b?.people);

	let groupForNumPeople = sortedPriceProfile[sortedPriceProfile.length - 1];
	for (const group of sortedPriceProfile) {
		if (group?.people >= numPeople) {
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
		return inventory?.priceProfile;
	}
	const { seatmapEmbeddedUrl } = pricing;
	const { seatMapInfo } = booking;
	if (seatmapEmbeddedUrl && seatMapInfo) {
		log('seatMapInfo', seatMapInfo);
		return seatMapInfo.map(info => ({
			priceProfileType: PROFILE_TYPE.PER_PERSON,

			persons: {
				type: 'ADULT',
				listingPrice: info.price,
				ageFrom: 5,
			},
		}));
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

	const promoDiscount = booking?.promoObject?.promoCodeDiscount;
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

	const { priceProfileType } = priceProfile;
	let totalPrice = 0;
	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		totalPrice = pricesWithSelections
			.map(priceWithSelection => {
				const { listingPrice, number } = priceWithSelection;
				return number * listingPrice;
			})
			.reduce((total, curr) => total + curr, 0);
	} else {
		totalPrice = pricesWithSelections[0].listingPrice;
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
		return selectionMap?.[personType.toUpperCase()];
	}
	return null;
};

export const getAMPersonProfile = selection => ({
	type: selection[0],
	people: selection[1],
});

export const getAMGroupProfile = groupSize => ({
	people: groupSize,
});

export const getAMPeopleProfile = ({ selectionMap, groupSize }) => {
	const type =
		groupSize > 0 ? PROFILE_TYPE.PER_GROUP : PROFILE_TYPE.PER_PERSON;
	const groupProfile = getAMGroupProfile(groupSize);
	const personProfiles = Object.entries(selectionMap)
		.filter(x => x[1] > 0)
		.map(x => getAMPersonProfile(x));
	return {
		type,
		personProfiles,
		groupProfile,
	};
};

export const getFormattedPhoneNumber = ({ countryDialCode, value }) =>
	value.replace(countryDialCode, `${countryDialCode}-`);

export const getAMCustomerUser = ({ booking }) => {
	const keyValueUserDetails = [];
	booking?.userFields.forEach((user, index) => {
		const singleUserFields = [];
		user.forEach(field => {
			if (!field) return;
			const fieldObj = {
				tourUserFieldId: field?.id,
				tourUserFieldType: field?.name,
				tourUserCustomFieldType: field?.customFieldType,
				customerNumber: index + 1,
				name: field?.displayName,
				value:
					field?.name === FIELD_NAME.PHONE
						? getFormattedPhoneNumber(field)
						: field?.value,
				required: field?.required,
			};
			singleUserFields.push(fieldObj);
		});
		if (singleUserFields.length) {
			keyValueUserDetails.push(singleUserFields);
		}
	});
	return keyValueUserDetails;
};

export const getTourUserDetails = ({ booking, tourId }) => {
	const keyValueUserDetails = [];
	const tourUserFields = getTourSelectionState(
		booking,
		tourId,
	)?.tourUserFields;
	tourUserFields.forEach((user, index) => {
		const singleUserFields = [];
		user.forEach(field => {
			if (!field) return;
			const fieldObj = {
				tourUserFieldId: field?.id,
				tourUserFieldType: field?.name,
				tourUserCustomFieldType: field?.customFieldType,
				customerNumber: index + 1,
				name: field?.displayName,
				value:
					field?.name === FIELD_NAME.PHONE
						? getFormattedPhoneNumber(field)
						: field?.value,
				required: field?.required,
			};
			singleUserFields.push(fieldObj);
		});
		if (singleUserFields.length) {
			keyValueUserDetails.push(singleUserFields);
		}
	});
	return keyValueUserDetails;
};

export const updateBookingDateTimezone = bookingDetails => {
	const { booking, originalTimezone, targetTimezone } = bookingDetails;
	const { selectedDate: viewSelectedDate, selectedTime: viewSelectedTime } =
		booking;
	const { date: selectedDate, time: selectedTime } = datetimeStrToTimezone({
		dateStr: viewSelectedDate,
		timeStr: viewSelectedTime,
		originalTimezone: originalTimezone || getLocalTimezone(),
		targetTimezone,
	});
	return {
		...booking,
		selectedTime: selectedTime,
		selectedDate,
	};
};

export const getBookingDetails = ({
	pricing,
	booking,
	applyingPromo = true,
	comment,
	reserveSessionId,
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
		applyingPromo && promoObject && promoObject?.isApplied
			? promoObject?.appliedPromoCode
			: null;
	const couponCode =
		applyingPromo && promoObject
			? promoObject?.promoCode
			: appliedPromoCode;
	const peopleProfile = getAMPeopleProfile({
		selectionMap,
		groupSize,
		seatMapInfo,
	});

	const inventoryTime = getFirstAvailableTimeAcrossTours(
		pricing,
		selectedDate,
		selectedTime,
	);
	const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
	const clientLanguage = booking?.language;
	const clientTimezone = getLocalTimezone();
	const clientCurrency = getClientCurrency(pricing);
	const billableValue = getBreakupObject(booking)?.billablePrice?.value;
	return {
		comment: `${getSmartLookUrl() || ''} | ${
			getClarityUrl() || ''
		} ${comment}`,
		inventoryDate: selectedDate,
		tourGroupId: id,
		inventoryTime,
		tourId: selectedTourId,
		peopleProfile,
		pricePayable,
		seatInfos: seatMapInfo,
		clientCurrency,
		clientLanguage,
		billableValue,
		itineraryComment,
		clientTimezone,
		reserveSessionId,
	};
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
		applyingPromo && promoObject && promoObject?.isApplied
			? promoObject?.appliedPromoCode
			: null;
	const couponCode =
		applyingPromo && promoObject
			? promoObject?.promoCode
			: appliedPromoCode;
	const peopleProfile = getAMPeopleProfile({
		selectionMap,
		groupSize,
		seatMapInfo,
	});
	const time = getFirstAvailableTimeInTourDate(
		pricing,
		selectedTourId,
		selectedDate,
		selectedTime,
	);

	const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
	const clientTimezone = getLocalTimezone();
	const clientCurrency = getClientCurrency(pricing);
	const billableValue = getBreakupObject(booking)?.billablePrice?.value;

	const bookingDetails = {
		comment: `${getSmartLookUrl() || ''} | ${
			getClarityUrl() || ''
		} ${comment}`,
		inventoryDate: selectedDate,
		inventoryTime: time,
		tourGroupId: id,
		tourId: selectedTourId,
		peopleProfile,
		pricePayable,
		seatInfos: seatMapInfo,
		clientLanguage,
		billableValue,
		itineraryComment,
		clientTimezone,
	};

	const variantBookingBreakupDetails = {
		bookingDetailsList: [bookingDetails],
		productId: Number(id),
		variantId: Number(selectedVariantId),
	};

	return {
		variantBookingBreakupRequestList: [variantBookingBreakupDetails],
		clientCurrency,
		couponCode,
	};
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
		applyingPromo && promoObject?.isApplied
			? promoObject?.appliedPromoCode
			: '';
	const couponCode =
		applyingPromo && promoObject
			? promoObject?.promoCode
			: appliedPromoCode;

	const hasEmptySelections = tourIds.some(tourId => {
		const tourSelections = comboSelections?.[String(tourId)];

		if (!tourSelections) return true;

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = tourSelections;

		const time = getFirstAvailableTimeInTourDate(
			pricing,
			tourId,
			selectedTourDate,
			selectedTourTime,
		);

		return (
			!selectedTourDate || !time || !(tourSelectionMap || tourGroupSize)
		);
	});

	if (hasEmptySelections) return null;

	const bookingDetails = tourIds.map(tourId => {
		const tourSelections = comboSelections?.[String(tourId)];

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
		const time = getFirstAvailableTimeInTourDate(
			pricing,
			tourId,
			selectedTourDate,
			selectedTourTime,
		);
		const pricePayable = Number(getPricePayable(getBreakupObject(booking)));
		const clientTimezone = getLocalTimezone();
		const billableValue = booking?.breakup?.billablePrice?.value;

		return {
			comment: `${getSmartLookUrl() || ''} | ${
				getClarityUrl() || ''
			} ${comment}`,
			inventoryDate: selectedTourDate,
			inventoryTime: time,
			tourGroupId: id,
			tourId,
			peopleProfile,
			pricePayable,
			seatInfos: seatMapInfo,
			clientLanguage,
			billableValue,
			itineraryComment,
			clientTimezone,
		};
	});

	const variantBookingBreakupDetails = {
		bookingDetailsList: bookingDetails,
		productId: Number(id),
		variantId: Number(selectedVariantId),
	};

	return {
		variantBookingBreakupRequestList: [variantBookingBreakupDetails],
		clientCurrency,
		couponCode,
	};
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
	subscriptions,
	product,
}) => {
	const {
		id,
		selectedVariantId,
		comboSelections,
		itineraryComment,
		seatMapInfo,
		language,
		fingerprintVisitorDetails,
	} = booking;
	const { tourIds } = pricing;
	const clientCurrency = getClientCurrency(pricing);
	const couponCode = getAppliedPromoCode(booking);
	let bookingRequestList;
	if (isComboVariant(pricing, selectedVariantId)) {
		bookingRequestList = tourIds.map(tourId => {
			const tourSelections = comboSelections?.[String(tourId)];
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
			const time = getFirstAvailableTimeInTourDate(
				pricing,
				tourId,
				selectedTourDate,
				selectedTourTime,
			);
			const pricePayable = Number(
				getPricePayable(getBreakupObject(booking)),
			);
			const clientTimezone = getLocalTimezone();
			const billableValue = booking?.breakup?.billablePrice?.value;
			const listBookingUserFields = getTourUserDetails({
				booking,
				tourId,
			});

			const bookingDetails = {
				comment: `${getSmartLookUrl() || ''} | ${
					getClarityUrl() || ''
				} ${comment}`,
				inventoryDate: selectedTourDate,
				inventoryTime: time,
				tourGroupId: id,
				tourId,
				peopleProfile,
				pricePayable,
				seatInfos: seatMapInfo,
				clientCurrency,
				clientLanguage: language,
				billableValue,
				itineraryComment,
				clientTimezone,
			};

			return {
				bookingDetails,
				listBookingUserFields,
			};
		});
	} else {
		const getDetails = isSeatmap(pricing)
			? getSeatmapBookingDetails
			: getBookingDetails;
		const bookingDetailsArgument = {
			pricing,
			booking,
			comment,
			applyingPromo: true,
		};
		if (isReservationFlow(product)) {
			const { selectedVariantId } = booking;
			const savedSessions = JSON.parse(
				read(RESERVATION_SESSION_STORAGE_KEY),
			);
			const isBroadwaySessionExpired = isReservedSessionExpired({
				product,
				booking,
			});
			if (
				!!savedSessions &&
				!!savedSessions[id] &&
				!!savedSessions[id][selectedVariantId] &&
				isBroadwaySessionExpired === false
			) {
				bookingDetailsArgument.reserveSessionId =
					savedSessions[id][selectedVariantId].reserveSessionId;
			}
		}
		const bookingDetails = getDetails(bookingDetailsArgument);
		const listBookingUserFields = getAMCustomerUser({
			booking,
		});
		const bookingRequest = {
			bookingDetails,
			listBookingUserFields,
		};
		bookingRequestList = [bookingRequest];
	}
	const variantBookingRequest = {
		bookingRequestList,
		productId: Number(id),
		variantId: Number(selectedVariantId),
	};
	const cardDetails =
		paymentMethod === PAYMENT_METHOD.CARD ? paymentInfo : null;
	const threeDSFailureRedirectUrl = `${window?.location.href}&${QUERY_PARAM.REDIRECT}=${THREE_DS_REDIRECT_TYPE.FAILURE}`;
	const paymentDetails = {
		cardDetails,
		paymentGateway,
		paymentMethod,
		usingHeadoutWalletPay: true,
		couponCode,
		externalPaymentSourceInfo,
		threeDSFailureRedirectUrl,
	};

	let fingerPrintDetails = null;
	if (fingerprintVisitorDetails) {
		const { incognito, ip, visitorId, requestId, browserName } =
			fingerprintVisitorDetails;
		fingerPrintDetails = {
			visitorId: visitorId,
			requestId: requestId,
			browser: browserName,
			isIncognito: incognito,
			ipAddress: ip,
		};
	}

	return {
		variantBookingRequestList: [variantBookingRequest],
		paymentDetails,
		affiliateMetadata,
		clientCurrency,
		clientLanguage: language,
		subscriptions,
		fingerPrintDetails,
	};
};

export const getTimeSlot = (pricing, tourDetails, availableSeatsMap) => {
	const { date, time, tourId } = tourDetails;
	const { currency } = pricing;
	const inventories = getInventoriesForTuple({ date, time, tourId }, pricing);
	if (!inventories) return null;

	const availability = getCombinedAvailability(
		inventories,
		availableSeatsMap,
	);
	const priceTag = getMinPriceTag({ inventories, currency });
	return { time, priceTag, availability };
};

export const getCombinedAvailability = (inventories, availableSeatsMap) => {
	if (!inventories)
		return {
			isLimited: true,
			seatsLeft: 0,
		};
	const combineAvailability = (combined, cur) => {
		const { isLimited: isCombinedLimited, seatsLeft: combinedSeatsLeft } =
			combined;
		const { isLimited: isCurLimited, seatsLeft: curSeatsLeft } = cur;
		return {
			isLimited: isCombinedLimited && isCurLimited,
			seatsLeft: combinedSeatsLeft + curSeatsLeft,
		};
	};

	return inventories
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
			if (filteredSeatMapData.length) {
				remaining = filteredSeatMapData?.[0]?.availableSeats.length;
			}
			// possible values of availability are UNLIMITED, LIMITED, CLOSED
			const isLimited = availability !== AVAILABILITY_TYPE.UNLIMITED;
			return { isLimited, seatsLeft: isLimited ? remaining : 0 };
		})
		.reduce(combineAvailability, { isLimited: true, seatsLeft: 0 });
};

export const getFreshUserFieldsArray = ({
	pricing,
	tourId,
	selectionMap,
	groupSize,
}) => {
	const tours = pricing?.tours;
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

	return userFieldsArray;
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

	const oldTourId = oldUserFields?.[0]?.[0]?.tourId;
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
		newUserFields = oldUserFields?.slice(0, 1);
	} else if (oldUserFields.length === 1) {
		if (customerCount > 1) {
			const tempUserFields = getFreshUserFieldsArray({
				pricing,
				tourId,
				selectionMap,
				groupSize,
			});
			newUserFields = tempUserFields.slice(1);
			newUserFields.unshift(oldUserFields?.[0]);
			return newUserFields;
		}
		return oldUserFields;
	} else if (customerCount > oldUserFields.length) {
		const tempUserFields = getFreshUserFieldsArray({
			pricing,
			tourId,
			selectionMap,
			groupSize,
		});
		const endOfOldUserFields = tempUserFields.slice(oldUserFields.length);
		newUserFields = [].concat(oldUserFields);
		newUserFields = newUserFields.concat(endOfOldUserFields);
		return newUserFields;
	} else if (customerCount < oldUserFields.length) {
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
	const emailIndex = userFields?.[0]?.findIndex(
		field => field?.name === FIELD_NAME.EMAIL,
	);
	// If field is not found, index will be -1. Return null in that case.
	return emailIndex !== -1 ? userFields?.[0]?.[emailIndex]?.value : null;
};

/* Returns value in name field from custom fields.
 * WARNING: Algo is O(N)
 */
export const getNameFromUserFields = ({ userFields }) => {
	const nameIndex = userFields?.[0].findIndex(
		field => field?.name === FIELD_NAME.NAME,
	);
	return nameIndex !== -1 ? userFields?.[0]?.[nameIndex]?.value : null;
};

/* Returns value in phone field from custom fields.
 * WARNING: Algo is O(N)
 */
export const getPhoneNumberFromUserFields = ({ userFields }) => {
	const phoneIndex = userFields?.[0].findIndex(
		field => field?.name === FIELD_NAME.PHONE,
	);
	return phoneIndex !== -1 ? userFields?.[0]?.[phoneIndex]?.value : null;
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
	return userFields?.[0].findIndex(item => item?.name === fieldName);
};

export const getPaxCount = selectionMap => {
	let paxCount = 0;
	selectionMap.forEach(value => {
		paxCount += value;
	});
	return paxCount;
};

export const getMicroauthDetails = booking => {
	return booking?.microauth?.microauthDetails;
};

export const getMicroauthVerificationStatus = booking => {
	return booking?.microauth?.microauthVerificationStatus;
};

export const getBookingStage = booking => {
	return booking?.stage;
};

export const getAddressLine = startPoint => {
	let { addressLine1: address } = startPoint;
	const { addressLine2, cityName, postalCode, state, countryCode } =
		startPoint;
	const addressArray = [];
	addressArray.push(addressLine2, cityName, postalCode, state, countryCode);
	addressArray.forEach(item => {
		address = item ? `${address}, ${item}` : address;
	});
	return address;
};

export const isBroadwayShow = product => {
	const { flowType } = product;
	if (flowType) return flowType === BOOKING_FLOW_TYPE.RESERVATION;
	else return false;
};

export const isLttShow = host => host.includes('london-theater-tickets');

export const getTourSelectionState = (booking, tourId) =>
	booking?.comboSelections?.[String(tourId)];

export const getTourUserFields = (booking, tourId) =>
	getTourSelectionState(booking, tourId)?.tourUserFields;

export const getCommonTourUserFields = booking =>
	Object.values(booking?.comboSelections)?.[0]?.tourUserFields;

/**
 * @param flowType
 * @param price
 * @param currencyCode
 * @param hasCurrencyParam: boolean
 * @param toursCount
 * @returns triggers the event for select page.
 */
export const triggerSelectPageEvents = ({
	flowType,
	price,
	currencyCode,
	hasCurrencyParam,
	toursCount,
	id,
	mbName,
}) => {
	if (!hasCurrencyParam) {
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.CURRENCY,
			value: currencyCode,
		});
	}

	if (
		flowType === ANALYTICS_FLOW_TYPE.HIFI_SEATMAP ||
		flowType === ANALYTICS_FLOW_TYPE.LOFI_SEATMAP
	) {
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.TGID]: Number(id),
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
			[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
			[ANALYTICS_PROPERTIES.FB_PIXEL_VALUE]: price,
			[ANALYTICS_PROPERTIES.FB_PIXEL_CURRENCY]: currencyCode,
			[ANALYTICS_PROPERTIES.NO_OF_TOUS]: toursCount,
		});
	} else {
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.TGID]: Number(id),
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
			[ANALYTICS_PROPERTIES.FB_PIXEL_VALUE]: price,
			[ANALYTICS_PROPERTIES.FB_PIXEL_CURRENCY]: currencyCode,
			[ANALYTICS_PROPERTIES.NO_OF_TOUS]: toursCount,
		});
	}
};

export const initialBookingState = {
	bookingId: null,
	bookingResponse: {
		bookedStatus: null,
		duration: 0,
		freeTourInfo: {
			id: null,
			name: '',
			biLink: '',
			discount: null,
			code: null,
		},
		id: 0,
		inventoryDiscount: 0,
		inventoryLocalDate: '',
		inventoryLocalTime: '',
		microauthDetails: {
			currencySymbol: null,
			id: null,
			scale: 2,
			status: 'PENDING',
			maxAttempts: 3,
			remainingAttempts: 3,
		},
		paymentTransactionId: null,
		priceCouponDiscount: 0,
		pricePayable: 0,
		pricePayableClientCurrencyAmount: 0,
		pricePayableClientCurrencyCode: '',
		pricePayableClientCurrencySymbol: '',
		pricePayableCurrencyCode: '',
		pricePayableUsd: 0,
		seatmapInfo: [],
		secureId: '',
		securePaymentVerificationInfo: {
			performRedirect: null,
			redirectUrl: null,
			redirectType: null,
		},
		status: '',
		totalCashback: 0,
		totalExtraCharges: 0,
		transactionAmount: 0,
		uiOrderId: null,
	},
	breakup: null,
	comboSelections: null,
	fetchingBreakup: null,
	groupSize: 0,
	id: null,
	instantCheckout: false,
	isBookButtonLocked: false,
	itineraryComment: null,
	itineraryDetails: null,
	language: null,
	microauth: {
		microauthDetails: {
			currencySymbol: null,
			id: null,
			scale: 2,
			status: 'PENDING',
			maxAttempts: 3,
			remainingAttempts: 3,
		},
		microauthVerificationStatus: {
			msg: null,
			success: false,
		},
	},
	paymentError: null,
	paymentCard: null,
	promoObject: null,
	seatMapInfo: null,
	selectedDate: null,
	selectedTime: null,
	selectedTourId: null,
	selectedVariantId: null,
	selectionMap: null,
	stage: null,
	userFields: null,
	tourOrdering: [],
	fingerprintVisitorDetails: null,
};

export const getPrimaryUserTraitsFromBooking = ({ booking, isCombo }) => {
	if (!booking) return null;
	let userFields;
	if (isCombo) {
		userFields = getCommonTourUserFields(booking);
	} else {
		userFields = booking?.userFields;
	}
	const jsUserFields = userFields?.[0];
	return jsUserFields.reduce((acc, field) => {
		if (field['level'] === FIELD_LEVEL.PRIMARY_CUSTOMER)
			return { ...acc, [field['name'].toLowerCase()]: field['value'] };
		return acc;
	}, {});
};

export const shouldShowValidity = validityType => {
	return (
		validityType === VALIDITY_TYPES.UNTIL_DATE ||
		validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE
	);
};

export const getFingerprintVisitorId = async (extendedResult = true) => {
	try {
		const fingerprint = await FingerprintJS.load({
			apiKey: FINGERPRINT_PUBLIC_API_KEY,
		});
		const result = await fingerprint.get({ extendedResult });
		return result;
	} catch (e) {
		return null;
	}
};

export const hasCustomerCountChanged = (booking, prevBooking) =>
	booking?.selectionMap !== prevBooking?.selectionMap ||
	booking?.groupSize !== prevBooking?.groupSize;
