import { fromJS, List } from 'immutable';
import {
	BROADWAY_SHOWS_LISTS,
	FIELD_ERROR,
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	INVENTORY_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import PricingUtils from './pricingUtils';
import {
	checkEmail,
	checkFullName,
	checkPhoneNumberValidity,
} from './validationUtils';
import DateUtils from './dateUtils';
import StringUtils from './stringUtils';
import { isAffiliate, shouldAllowBooking } from './conciergeUtils';
import SeatmapUtils from './seatmapUtils';
import AMBooking from 'Models/AMBooking/booking';
import AMBookingDetails from 'Models/AMBooking/bookingDetails';
import AMPaymentDetails from 'Models/AMBooking/paymentDetails';
import AMPeopleProfile from 'Models/AMBooking/peopleProfile';
import AMPersonProfile from 'Models/AMBooking/personProfile';
import AMGroupProfile from 'Models/AMBooking/groupProfile';
import TimeSlot from 'Models/timeSlot';
import Availability from 'Models/availability';
import { getBreakup, getPricePayable } from './breakupUtils';
import LogUtils from './logUtils';
import { getSmartLookUrl } from './smartLookUtils';
import { strings } from 'Constants/strings';
import Gen from './gen';
import ProductUtils from './productUtils';

class BookingUtils {
	static getTotalPassengersFromBooking(booking) {
		const { selectionMap, groupSize } = booking;
		return BookingUtils.getCustomerCount({ selectionMap, groupSize });
	}

	static getCustomerCount({ selectionMap, groupSize }) {
		return selectionMap && selectionMap.size !== 0
			? selectionMap.valueSeq().reduce((people, total) => total + people)
			: groupSize;
	}

	/**
	 * @param name the user field or just the name of the user field as an object
	 * @returns {function} the validation function for that user field
	 */
	static getUserFieldValidationFunc({ name }) {
		switch (name) {
			case FIELD_NAME.NAME:
				return checkFullName;
			case FIELD_NAME.EMAIL:
				return checkEmail;
			case FIELD_NAME.PHONE:
				return checkPhoneNumberValidity;
			case FIELD_NAME.WEIGHT:
				return Gen.isEmptyString;
			default:
				return Gen.isEmptyString;
		}
	}

	/**
	 * @param name the user field or just the name of the user field as an object
	 * @returns {string} the error message for that user field
	 */
	static getUserFieldErrorMessage({ name }) {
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
	}

	/**
	 * @param name add subtext to user field
	 * @param isGiftCreditProduct
	 * @param isSelfCreditProduct
	 * @returns {string} the error message for that user field
	 */
	static getUserFieldSubText({
		name,
		isGiftCreditProduct,
		isSelfCreditProduct,
	}) {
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
	}

	static getScheduleInfo(booking, pricing) {
		let scheduleInfo = '';

		const { selectedDate, selectedTime, selectedTourId } = booking;

		const tour = PricingUtils.getTour(pricing, selectedTourId);
		const inventory = PricingUtils.getAvailableInventory(
			{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
			pricing,
		);
		if (!tour || !inventory) {
			return '';
		}

		const { inventoryType } = tour;
		const startTime = DateUtils.formatTime(inventory.get('startTime'));
		const endTime = DateUtils.formatTime(inventory.get('endTime'));
		const duration = DateUtils.formatDurationToHoursMinutes(
			tour.get('duration'),
		);

		if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
			scheduleInfo = strings.formatString(
				strings.DBPOC_OPEN_UNTIL,
				endTime,
			);
		} else if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
		) {
			scheduleInfo = `Open between ${startTime} - ${endTime}. Your ticket is for ${duration}.`;
		} else if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
		) {
			scheduleInfo = `Open between ${startTime} - ${endTime}`;
		}
		return scheduleInfo;
	}

	static getBookingId(bookingResponse) {
		return bookingResponse.bookings[0].id;
	}

	static getScheduleInfoList(pricing, date) {
		const { tours } = pricing;
		return tours
			.map(tour => tour.get('id'))
			.map(tourId => {
				const inventories = PricingUtils.getInventoriesForTuple(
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
			.map(booking => BookingUtils.getScheduleInfo(booking, pricing));
	}

	static getSlotDescription(booking, pricing, product) {
		const isDigitalExperienceProduct =
			product && ProductUtils.isDigitalExperienceProduct(product);
		const { selectedDate, selectedTime, selectedTourId: tourId } = booking;
		const dateTime = DateUtils.localDateTimetoMomentDate(
			selectedDate,
			selectedTime,
		);
		const date = DateUtils.formatUsingMoment(dateTime, 'ddd, MMM D');
		const time = DateUtils.formatUsingMoment(dateTime, 'hh:mm A');
		const timezoneSuffix = isDigitalExperienceProduct
			? DateUtils.getLocalTimezoneSuffix()
			: '';
		const tour = PricingUtils.getTour(pricing, tourId);
		const { inventoryType } = tour;
		const isFixedStart =
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;

		return isFixedStart ? `${date}, ${time}${timezoneSuffix}` : `${date}`;
	}

	/*
		Return an object with keys:
		dateOfMonth, monthName, expandedDate, timeWithoutSeconds
	*/
	static getConstructedDateTimeData(booking, pricing) {
		const { selectedDate, selectedTime, selectedTourId: tourId } = booking;
		const dateTime = DateUtils.localDateTimetoJSDate(
			selectedDate,
			selectedTime,
		);
		const expandedDate = DateUtils.format(dateTime, 'ddd, dS mmm, yyyy');
		let timeWithoutSeconds = DateUtils.format(dateTime, 'h:MM tt');
		const monthName = DateUtils.format(dateTime, 'mmm');
		const dateOfMonth = DateUtils.format(dateTime, 'dd');

		// Handle case of embedded seat maps - if no variant selected then simple return the time.
		if (tourId) {
			const tour = PricingUtils.getTour(pricing, tourId);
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
	}

	static getAddressLine = startPoint => {
		let { addressLine1: address } = startPoint;
		const {
			addressLine2,
			cityName,
			postalCode,
			state,
			countryCode,
		} = startPoint;
		const addressArray = [];
		addressArray.push(
			addressLine2,
			cityName,
			postalCode,
			state,
			countryCode,
		);
		addressArray.forEach(item => {
			address = item ? `${address}, ${item}` : address;
		});
		return address;
	};

	static getTicketDescription(booking, pricing) {
		const tourCount = pricing.get('tours').size;
		const { selectedTourId: tourId } = booking;

		// Handle case of embedded seatmaps - no variant is selected.
		if (!tourId) {
			return null;
		}
		const tour = PricingUtils.getTour(pricing, tourId);
		const { name: tourName } = tour;
		const multiVariant = tourCount > 1;

		if (multiVariant) {
			return `${tourName}`;
		}

		return null;
	}

	static getPeopleDisplayDescription(booking) {
		const { selectionMap, groupSize } = booking;
		const selections = BookingUtils.getPeopleSelections(booking);
		if (selectionMap && selectionMap.size > 0) {
			return selections
				.map(selection => {
					let personDisplayName;
					if (strings.CP_PERSON_TYPES[selection.type]) {
						personDisplayName =
							selection.number > 1
								? strings.CP_PERSON_TYPES[selection.type].plural
								: strings.CP_PERSON_TYPES[selection.type]
										.singular;
					} else {
						personDisplayName = StringUtils.capitalizeFirstLetter(
							selection.type,
						);
					}
					return `${selection.number} ${personDisplayName}`;
				})
				.join(', ');
		} else if (groupSize > 0) {
			return selections
				.map(
					selection =>
						`${
							selection.number
						} ${StringUtils.capitalizeFirstLetter(selection.type)}`,
				)
				.join(', ');
		}
		return '';
	}

	/**
	 * @param booking
	 * @returns string 2 Adult, 1 Child or 3 tickets
	 */
	static getPeopleDescription(booking) {
		const selections = BookingUtils.getPeopleSelections(booking);
		const selectionAsStringArray = selections.map(sel => {
			const { number, type } = sel;
			return `${number} ${StringUtils.capitalizeFirstLetter(type)}`;
		});
		return selectionAsStringArray.join(', ');
	}

	/**
	 * @param booking
	 * returns {Object} {nos: [2, 1], types: ['ADULT', 'CHILD']} or {nos: [3], types: ['Tickets']}
	 */
	static getPeopleSelections(booking) {
		const { selectionMap, groupSize } = booking;
		const selections = [];
		if (selectionMap && selectionMap.size > 0) {
			// PROFILE_TYPE = PERSON
			for (const selection of selectionMap.entrySeq()) {
				const type = selection[0];
				const number = selection[1];
				if (number > 0) {
					selections.push({ number, type });
				}
			}
		} else if (groupSize > 0) {
			// PROFILE_TYPE = GROUP
			const type = groupSize > 1 ? 'Tickets' : 'Ticket';
			selections.push({ number: groupSize, type });
		}

		return selections;
	}

	/**
	 * @param pricing
	 * @param booking
	 * @param priceProfile
	 * @returns {Array} [{number: 2, type: ADULT, price: 80.50},...] or [{number: 3, type: Tickets, price: 200}]
	 */
	static getPricesWithSelections(pricing, booking, priceProfile) {
		let pricesWithSelections = [];
		if (!priceProfile) return pricesWithSelections;
		const { type, persons, groups } = priceProfile;
		const inventory = BookingUtils.getSelectedInventory(pricing, booking);
		const { originalPriceProfileId } = inventory;
		const selections = BookingUtils.getPeopleSelections(booking);

		const getPerson = personType =>
			persons.filter(person => person.get('type') === personType).first();

		if (type === PROFILE_TYPE.PER_PERSON) {
			pricesWithSelections = selections.map(selection => {
				const person = getPerson(selection.type);
				const { price, displayName } = person;
				const originalProfilePersons = pricing.getIn([
					'priceProfileMap',
					String(originalPriceProfileId),
					'persons',
				]);
				const originaPricingObject = originalProfilePersons.find(
					object => {
						return person.get('type') === object.get('type');
					},
				);

				return {
					number: selection.number,
					type: selection.type,
					price,
					originalPrice: originaPricingObject.get('price'),
					displayName:
						(Number(selection.number) > 1
							? strings.CP_PERSON_TYPES[selection.type].plural
							: strings.CP_PERSON_TYPES[selection.type]
									.singular) || displayName,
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
			const groupForNumPeople = BookingUtils.getGroupForNumPeople(
				groups,
				numPeople,
			);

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
	}

	static getGroupForNumPeople(groups, numPeople) {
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
	}

	static getSelectedInventory(pricing, booking) {
		const {
			selectedTourId: tourId,
			selectedDate: date,
			selectedTime: time,
		} = booking;
		return PricingUtils.getAvailableInventory(
			{ date, time, tourId },
			pricing,
		);
	}

	static getPriceProfile(pricing, booking) {
		const inventory = BookingUtils.getSelectedInventory(pricing, booking);
		if (inventory) {
			return inventory.get('finalPriceProfile');
		}
		const { seatmapEmbeddedUrl } = pricing;
		const { seatMapInfo } = booking;
		if (seatmapEmbeddedUrl && seatMapInfo) {
			LogUtils.log('seatMapInfo', seatMapInfo);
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
	}

	static getNetPricePayable({
		pricing,
		booking,
		deductPromoCodeDiscount = true,
		walletCredits = 0,
	}) {
		const priceProfile = this.getPriceProfile(pricing, booking);

		const selections = this.getPeopleSelections(booking);
		let totalPrice = this.getTotalPriceForProfile(priceProfile, selections);

		const promoDiscount = booking.getIn([
			'promoObject',
			'promoCodeDiscount',
		]);
		if (deductPromoCodeDiscount && promoDiscount) {
			totalPrice -= promoDiscount;
		}
		totalPrice = Math.max(totalPrice - walletCredits, 0);

		return totalPrice;
	}

	static getTotalPriceForProfile(priceProfile, selections) {
		const pricesWithSelections = BookingUtils.getPricesWithSelections(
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
	}

	/**
	 * @param personType
	 * @param selectionMap stored in Booking
	 * @returns Number corresponding to the personType in the map.
	 */
	static getSelectedNumberFromMap(personType, selectionMap) {
		if (personType && selectionMap) {
			return selectionMap.get(personType.toUpperCase());
		}
		return null;
	}

	static getAMPersonProfile(selection) {
		return new AMPersonProfile(
			fromJS({
				type: selection[0],
				people: selection[1],
			}),
		);
	}

	static getAMGroupProfile(groupSize) {
		return new AMGroupProfile(
			fromJS({
				people: groupSize,
			}),
		);
	}

	static getAMPeopleProfile({ selectionMap, groupSize }) {
		const type =
			groupSize > 0 ? PROFILE_TYPE.PER_GROUP : PROFILE_TYPE.PER_PERSON;
		const groupProfile = BookingUtils.getAMGroupProfile(groupSize);
		const personProfiles = selectionMap
			.entrySeq()
			.filter(x => x[1] > 0)
			.map(x => BookingUtils.getAMPersonProfile(x));
		return new AMPeopleProfile(
			fromJS({
				type,
				personProfiles,
				groupProfile,
			}),
		);
	}

	static getAMCustomerUser({ booking }) {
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
	}

	static getAMPaymentDetails({ paymentInfo }) {
		return new AMPaymentDetails(fromJS(paymentInfo));
	}

	static updateBookingDateTimezone(bookingDetails) {
		const { booking, originalTimezone, targetTimezone } = bookingDetails;
		const {
			selectedDate: viewSelectedDate,
			selectedTime: viewSelectedTime,
		} = booking;
		const {
			date: selectedDate,
			time: selectedTime,
		} = DateUtils.datetimeStrToTimezone({
			dateStr: viewSelectedDate,
			timeStr: viewSelectedTime,
			originalTimezone: originalTimezone || DateUtils.getLocalTimezone(),
			targetTimezone,
		});
		const updatedBooking = booking.update(oldBooking =>
			oldBooking
				.set('selectedTime', selectedTime)
				.set('selectedDate', selectedDate),
		);
		return updatedBooking;
	}

	static getAMBookingDetails({
		pricing,
		booking,
		applyingPromo = true,
		comment,
	}) {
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
		const peopleProfile = BookingUtils.getAMPeopleProfile({
			selectionMap,
			groupSize,
			seatMapInfo,
		});
		const inventory = PricingUtils.getAvailableInventory(
			{ date: selectedDate, time: selectedTime, tourId: selectedTourId },
			pricing,
		);
		const calipsoPriceProfileHid =
			inventory && inventory.getIn(['finalPriceProfile', 'hid']);
		const filteredTour = pricing
			.get('tours')
			.filter(tour => tour.get('id') === selectedTourId);
		const tourHid = filteredTour.getIn([0, 'hid']);
		const pricePayable = Number(getPricePayable(getBreakup(booking)));
		const clientLanguage = booking.get('language');
		const clientTimezone = DateUtils.getLocalTimezone();
		const clientCurrency = pricing.getIn(['currency', 'code']);
		const billableValue = booking.getIn([
			'breakup',
			'billablePrice',
			'value',
		]);

		return new AMBookingDetails(
			fromJS({
				comment: `sl=${getSmartLookUrl() || ''} ${comment}`,
				inventoryDate: selectedDate,
				inventoryTime: selectedTime,
				calipsoPriceProfileHid,
				tourGroupId: id,
				tourId: selectedTourId,
				tourHid,
				peopleProfile,
				couponCode,
				pricePayable,
				seatInfos: seatMapInfo,
				clientCurrency,
				clientLanguage,
				billableValue,
				itineraryComment,
				clientTimezone,
			}),
		);
	}

	static getAMBooking({
		pricing,
		booking,
		paymentInfo,
		comment,
		paymentGateway,
	}) {
		const amListBookingUserFields = BookingUtils.getAMCustomerUser({
			booking,
		});
		const amPaymentDetails = BookingUtils.getAMPaymentDetails({
			paymentInfo,
		});
		const amBookingDetails = BookingUtils.getAMBookingDetails({
			pricing,
			booking,
			comment,
			applyingPromo: true,
		});
		return new AMBooking(
			fromJS({
				bookingDetails: amBookingDetails,
				paymentDetails: amPaymentDetails,
				listBookingUserFields: amListBookingUserFields,
				usingHeadoutWalletPay: true,
				paymentGatewayCode: paymentGateway,
			}),
		);
	}

	static getTimeSlot(pricing, tourDetails, availableSeatsMap) {
		const { date, time, tourId } = tourDetails;
		const { priceProfileMap, currency } = pricing;
		const inventories = PricingUtils.getInventoriesForTuple(
			{ date, time, tourId },
			pricing,
		);
		if (!inventories) return null;

		const availability = BookingUtils.getCombinedAvailability(
			inventories,
			availableSeatsMap,
		);
		const priceTag = PricingUtils.getMinPriceTag(
			inventories,
			priceProfileMap,
			currency,
		);
		return new TimeSlot(fromJS({ time, priceTag, availability }));
	}

	static getCombinedAvailability(inventories, availableSeatsMap) {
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
				const filteredSeatMapData = SeatmapUtils.filterSeatMapBySlot({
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
	}

	static isUserFieldsPresent = booking => booking.has('userFields');

	static getFreshUserFieldsArray({ pricing, customerCount, tourId }) {
		// Get Tour ID
		const tours = pricing.get('tours').toJS();
		const indexOfUserDetails = tours.findIndex(tour => tour.id === tourId);
		const userFields = tours[indexOfUserDetails].userFields;
		const primaryCustomerFields = [];
		const allCustomerFields = [];
		userFields.forEach(field => {
			const fieldStruct = JSON.parse(JSON.stringify(field));
			fieldStruct.edited = false;
			// level
			if (field.level === 'PRIMARY_CUSTOMER') {
				primaryCustomerFields.push(fieldStruct);
			} else {
				// ALL_CUSTOMER
				allCustomerFields.push(fieldStruct);
				primaryCustomerFields.push(fieldStruct);
			}
		});
		let customerArrayWithFields;
		if (customerCount > 0 && allCustomerFields.length > 0) {
			customerArrayWithFields = Array(
				...Array(customerCount - 1),
			).map(() => JSON.parse(JSON.stringify(allCustomerFields)));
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
	}

	static getUserFieldsArray({
		pricing,
		customerCount,
		tourId,
		oldUserFields,
	}) {
		if (oldUserFields) {
			const oldTourId = oldUserFields.getIn([0, 0, 'tourId']);
			if (oldTourId !== tourId) {
				return BookingUtils.getFreshUserFieldsArray({
					pricing,
					customerCount,
					tourId,
				});
			}
			let newUserFields = oldUserFields;
			// in this case just add or remove entries, take care of 0 customerCount
			if (customerCount === 0) {
				// keep only primary user
				newUserFields = oldUserFields.take(1);
			} else if (oldUserFields.size === 1) {
				if (customerCount > 1) {
					const tempUserFields = BookingUtils.getFreshUserFieldsArray(
						{ pricing, customerCount, tourId },
					);
					newUserFields = tempUserFields
						.slice(1)
						.unshift(oldUserFields.first());
					return newUserFields;
				}
				return oldUserFields;
			} else if (customerCount > oldUserFields.size) {
				const tempUserFields = BookingUtils.getFreshUserFieldsArray({
					pricing,
					customerCount,
					tourId,
				});
				const endOfOldUserFields = tempUserFields.slice(
					oldUserFields.size,
				);
				newUserFields = new List().concat(oldUserFields);
				newUserFields = newUserFields.concat(endOfOldUserFields);
				return newUserFields;
			} else if (customerCount < oldUserFields.size) {
				newUserFields = oldUserFields.slice(0, customerCount);
			}
			return newUserFields;
		}
		return BookingUtils.getFreshUserFieldsArray({
			pricing,
			customerCount,
			tourId,
		});
	}

	// Wallet credits a user has.
	static getWalletCredits(user) {
		if (!user) return 0;
		const { walletCredits, walletToBaseCurrencyConversionRate } = user;
		if (walletToBaseCurrencyConversionRate) {
			return walletCredits * walletToBaseCurrencyConversionRate;
		}
		return walletCredits;
	}

	static isOnRequest(pricing, booking, cookies) {
		return isAffiliate(cookies) && !shouldAllowBooking(pricing, booking);
	}

	/* Returns value in email field from custom fields.
	 * WARNING: Algo is O(N)
	 */
	static getUserEmailFromUserFields(booking) {
		const { userFields } = booking;
		const emailIndex = userFields
			.get(0)
			.findIndex(field => field.get('name') === 'EMAIL');
		// If field is not found, index will be -1. Return null in that case.
		return emailIndex !== -1
			? userFields.getIn([0, emailIndex, 'value'])
			: null;
	}

	/* Returns value in name field from custom fields.
	 * WARNING: Algo is O(N)
	 */
	static getNameFromUserFields({ userFields }) {
		const nameIndex = userFields
			.get(0)
			.findIndex(field => field.get('name') === 'NAME');
		return nameIndex !== -1
			? userFields.getIn([0, nameIndex, 'value'])
			: null;
	}

	/* Returns value in phone field from custom fields.
	 * WARNING: Algo is O(N)
	 */
	static getPhoneNumberFromUserFields({ userFields }) {
		const phoneIndex = userFields
			.get(0)
			.findIndex(field => field.get('name') === 'PHONE');
		return phoneIndex !== -1
			? userFields.getIn([0, phoneIndex, 'value'])
			: null;
	}

	static getGifteeEmailFromUserFields({ userFields }) {
		const emailIndex = userFields
			.get(0)
			.findIndex(
				field =>
					field.get('displayName') === GIFT_CARD_USER_FIELDS.EMAIL,
			);
		return emailIndex !== -1
			? userFields.getIn([0, emailIndex, 'value'])
			: null;
	}

	static getCustomerEmail(user, booking) {
		if (user) {
			const { email } = user;
			return email;
		}
		return BookingUtils.getUserEmailFromUserFields(booking);
	}

	static getUserFieldIndex(userFields, fieldName) {
		return userFields
			.first()
			.findIndex(item => item.get('name') === fieldName);
	}

	static getPaxCount(selectionMap) {
		let paxCount = 0;
		selectionMap.forEach(value => {
			paxCount += value;
		});
		return paxCount;
	}

	static getMicroauthDetails(booking) {
		return booking.getIn(['microauth', 'microauthDetails']);
	}

	static getMicroauthVerificationStatus(booking) {
		return booking.getIn(['microauth', 'microauthVerificationStatus']);
	}

	static getBookingStage(booking) {
		return booking.get('stage');
	}

	static isBroadwayShow = id => {
		return BROADWAY_SHOWS_LISTS.includes(id);
	};

	static getGiftCreditsUserField(userFields) {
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
	}

	static getGiftCreditsUserFieldIndexes() {
		const indexArray = [...Array(6).keys()];
		const primaryUserDetailsIndex = indexArray.splice(0, 3);
		[indexArray[0], indexArray[1]] = [indexArray[1], indexArray[0]];
		return indexArray.concat(primaryUserDetailsIndex);
	}
}

BookingUtils.UNKNOWN_ERROR =
	'Oops! Some error occurred. Try reloading the page.';

export default BookingUtils;
