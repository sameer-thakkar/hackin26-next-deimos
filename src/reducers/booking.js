import { fromJS, List, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import {
	BOOKING_STATUS,
	DATA_SOURCE_TYPE,
	FIELD_NAME,
	MICROAUTH_STATUS,
	THUNK_ERROR_CODES,
} from 'Constants/constants';
import Booking from 'Models/booking';
import BookingResponse from 'Models/bookingResponse';
import BreakupObject from 'Models/breakup';
import PromoObject from 'Models/promoObject';
import {
	getBookingId,
	getCustomerCount,
	getTourSelectionState,
	getUserFieldIndex,
	getUserFieldsArray,
} from 'Utils/bookingUtils';
import { customMergeDeep } from 'Utils/gen';
import { getAllBookingsFromStore } from 'Utils/localStoreUtils';
import {
	getInventoriesForTuple,
	getPeopleSelectionsFromProduct,
} from 'Utils/pricingUtils';
import MicroauthResponse from 'Models/microauth/microauthResponse';
import MicroauthDetails from 'Models/microauth/microauthDetails';
import { error } from 'Utils/logUtils';

export const bookings = (state = getAllBookingsFromStore(), action) => {
	switch (action.type) {
		case ActionTypes.SET_BOOKING_SLOT: {
			const { id, pricing } = action;
			let { time, tourId } = action;
			let booking = state.get(id);
			if (booking) {
				const {
					selectedDate,
					selectedTime: bookingTime,
					selectedTourId: bookingTourId,
					userFields: oldUserFields,
				} = booking;
				tourId = tourId || bookingTourId;
				time = time || bookingTime;
				const inventories = getInventoriesForTuple(
					{ date: selectedDate, time, tourId },
					pricing,
				);
				if (inventories) {
					const {
						selectionMap,
						groupSize,
					} = getPeopleSelectionsFromProduct(
						inventories.first(),
						pricing,
					);
					const userFields = getUserFieldsArray({
						pricing,
						tourId,
						oldUserFields,
						selectionMap,
						groupSize,
					});
					booking = booking.merge(
						new Map({
							selectedTime: time,
							selectedTourId: tourId,
							selectionMap,
							groupSize,
							promoObject: new PromoObject(fromJS({})),
							userFields,
						}),
					);
				} else {
					error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_USER_FIELDS: {
			const { id, pricing } = action;
			let { time, tourId } = action;
			let booking = state.get(id);
			if (booking) {
				const {
					selectedDate,
					selectedTime: bookingTime,
					selectedTourId: bookingTourId,
					userFields: oldUserFields,
				} = booking;
				tourId = tourId || bookingTourId;
				time = time || bookingTime;
				const inventories = getInventoriesForTuple(
					{ date: selectedDate, time, tourId },
					pricing,
				);
				if (inventories) {
					const { selectionMap, groupSize } = booking;
					const userFields = getUserFieldsArray({
						pricing,
						tourId,
						oldUserFields,
						selectionMap,
						groupSize,
					});
					booking = booking.merge(
						new Map({
							selectedTime: time,
							selectedTourId: tourId,
							selectionMap,
							groupSize,
							promoObject: new PromoObject(fromJS({})),
							userFields,
						}),
					);
				} else {
					error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_SEATMAP: {
			const { id, seatMapInfo } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('seatMapInfo', seatMapInfo);
			} else {
				throw new Error('Booking object not set-');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_DATE: {
			const { id, date } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('selectedDate', date);
				if (!date) {
					booking = booking.set('selectedTime', null);
					booking = booking.set('selectedTourId', null);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_TIME: {
			const { id } = action;
			const { time } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('selectedTime', time);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_TOUR_ID: {
			const { id, tourId } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('selectedTourId', tourId);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_VARIANT_ID: {
			const { id, variantId } = action.payload;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('selectedVariantId', variantId);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_DATE: {
			const { id, date, tourId } = action.payload;
			let booking = state.get(id);
			if (booking) {
				if (!booking.get('comboSelections')) {
					booking = booking.set('comboSelections', new Map({}));
				}
				const comboSelection = new Map({
					[tourId]: new Map({
						selectedTourDate: date,
					}),
				});
				booking = booking.mergeDeepIn(
					['comboSelections'],
					comboSelection,
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_TIME: {
			const { id, time, tourId } = action.payload;
			let booking = state.get(id);
			if (booking) {
				booking = booking.setIn(
					['comboSelections', tourId, 'selectedTourTime'],
					time,
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_SLOT: {
			const { id, tourId, pricing } = action;
			let booking = state.get(id);
			if (booking) {
				const tourSelections = getTourSelectionState(booking, tourId);
				if (tourSelections) {
					const {
						selectedTourDate: date,
						selectedTourTime: time,
						tourUserFields: oldUserFields,
					} = tourSelections;
					const inventories = getInventoriesForTuple(
						{ date, time, tourId },
						pricing,
					);
					if (inventories) {
						const {
							selectionMap,
							groupSize,
						} = getPeopleSelectionsFromProduct(
							inventories.first(),
							pricing,
						);
						const userFields = getUserFieldsArray({
							pricing,
							tourId,
							oldUserFields,
							selectionMap,
							groupSize,
						});
						const comboSelection = new Map({
							[tourId]: new Map({
								tourUserFields: userFields,
							}),
						});
						booking = booking.mergeDeepIn(
							['comboSelections'],
							comboSelection,
						);
						booking = booking.merge(
							new Map({
								promoObject: new PromoObject(fromJS({})),
							}),
						);
					} else {
						error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
					}
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_PEOPLE: {
			const { id, tourId, pricing } = action.payload;
			let { selectionMap, groupSize } = action.payload;
			let booking = state.get(id);
			if (booking) {
				const tourSelections = getTourSelectionState(booking, tourId);
				if (tourSelections) {
					const { tourUserFields: oldUserFields } = tourSelections;
					selectionMap = selectionMap || new Map({});
					groupSize = groupSize || 0;
					const userFields = getUserFieldsArray({
						pricing,
						tourId,
						oldUserFields,
						selectionMap,
						groupSize,
					});
					if (!booking.get('comboSelections')) {
						booking = booking.set('comboSelections', new Map({}));
					}
					const comboSelection = new Map({
						[tourId]: new Map({
							tourSelectionMap: selectionMap,
							tourGroupSize: groupSize,
						}),
					});
					booking = booking.mergeDeepIn(
						['comboSelections'],
						comboSelection,
					);
					booking = booking.setIn(
						['comboSelections', tourId, 'tourUserFields'],
						userFields,
					);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_ORDERING: {
			const { id } = action;
			const { tourOrdering } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('tourOrdering', new List(tourOrdering));
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_AUTO_APPLIED_COUPON: {
			const { id } = action;
			const { couponCode } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('autoAppliedCoupon', couponCode);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_LANG: {
			const { id, lang = 'en' } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('language', lang);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_ITINERARY_COMMENT: {
			const { id, comment } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('itineraryComment', comment);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.MAKING_BOOKING: {
			const { id } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.setIn(
					['bookingResponse', 'status'],
					BOOKING_STATUS.PENDING,
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.MADE_BOOKING: {
			const { id, status } = action; // const {id, json, status} = action;
			// TODO: parse json and update
			let booking = state.get(id);
			if (booking) {
				booking = booking.setIn(['bookingResponse', 'status'], status); // Do failed based on parsing
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_USER_DETAILS: {
			const { id, userDetails } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('userFields', userDetails);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_USER_DETAILS: {
			const { id, tourId, userDetails } = action;
			let booking = state.get(id);
			if (booking) {
				const comboSelections = new Map({
					[tourId]: new Map({
						tourUserFields: userDetails,
					}),
				});
				booking = booking.mergeDeepIn(
					['comboSelections'],
					comboSelections,
				);
				booking = booking.set('userFields', userDetails);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_COUNTRY_DIAL_CODE: {
			const { id, code } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('countryDialCode', code);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_USER_FIELD_VALUES: {
			const { id, userFieldValues } = action;
			const { name, email, phone, gifteeEmailAddress } = userFieldValues;
			let booking = state.get(id);
			if (booking) {
				const { userFields } = booking;
				const nameIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.NAME,
				);
				const emailIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.EMAIL,
				);
				const phoneIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.PHONE,
				);
				let updatedUserFields = userFields
					.setIn([0, nameIndex, 'value'], name)
					.setIn([0, emailIndex, 'value'], email)
					.setIn([0, phoneIndex, 'value'], phone);
				if (gifteeEmailAddress) {
					updatedUserFields = updatedUserFields.setIn(
						[0, 3, 'value'],
						gifteeEmailAddress,
					);
				}
				booking = booking.set('userFields', updatedUserFields);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_TOUR_USER_FIELD_VALUES: {
			const { id, tourId, userFieldValues } = action;
			const { name, email, phone, gifteeEmailAddress } = userFieldValues;
			let booking = state.get(id);
			if (booking) {
				const { tourUserFields: userFields } = getTourSelectionState(
					booking,
					tourId,
				);
				const nameIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.NAME,
				);
				const emailIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.EMAIL,
				);
				const phoneIndex = getUserFieldIndex(
					userFields,
					FIELD_NAME.PHONE,
				);
				let updatedUserFields = userFields
					.setIn([0, nameIndex, 'value'], name)
					.setIn([0, emailIndex, 'value'], email)
					.setIn([0, phoneIndex, 'value'], phone);
				if (gifteeEmailAddress) {
					updatedUserFields = updatedUserFields.setIn(
						[0, 3, 'value'],
						gifteeEmailAddress,
					);
				}
				const comboSelections = new Map({
					[tourId]: new Map({
						tourUserFields: updatedUserFields,
					}),
				});
				booking = booking.mergeDeepIn(
					['comboSelections'],
					comboSelections,
				);
				booking = booking.set('userFields', updatedUserFields);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.FETCHING_BREAKUP: {
			const { id, promoCode } = action;
			let booking = state.get(id);
			if (booking) {
				const promoObject = new PromoObject(
					fromJS({
						isApplied: false,
						promoCode,
						appliedPromoCode: promoCode,
					}),
				);
				booking = booking.set('promoObject', promoObject);
				booking = booking.set('fetchingBreakup', true);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.FETCHED_BREAKUP: {
			const { id, couponCode, breakup, selectedVariantId } = action;
			const { usingCoupon } = breakup;
			let booking = state.get(id);
			if (booking) {
				const { breakup: previousBreakup } = booking;
				const promoObject = new PromoObject(
					fromJS({
						promoCode: couponCode,
						appliedPromoCode: couponCode,
						isApplied: usingCoupon,
						shallApplyPromoCode: false,
					}),
				);

				const breakupObject = new BreakupObject(fromJS(breakup));
				const finalBreakupObject = fromJS({
					...(previousBreakup && { ...previousBreakup.toJS() }),
					[String(selectedVariantId)]: breakupObject.toJS(),
				});
				booking = booking.set('promoObject', promoObject);
				booking = booking.set('breakup', finalBreakupObject);
				booking = booking.set('fetchingBreakup', false);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_PROMO_CODE: {
			const { id, promoCode } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.setIn(
					['promoObject', 'promoCode'],
					promoCode,
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.APPLY_PROMO_CODE: {
			const { id } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.setIn(
					['promoObject', 'shallApplyPromoCode'],
					true,
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_STAGE: {
			const { id, stage } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('stage', stage);
			} else {
				throw new Error('Booking object not set');
			}

			return state.set(id, booking);
		}
		case ActionTypes.RESET_BOOKING: {
			const { id } = action;
			const booking = new Booking(
				fromJS({
					id: Number(id),
				}),
			);
			return state.set(String(id), booking);
		}
		case ActionTypes.SET_BOOKING_PEOPLE: {
			const { id, pricing } = action;
			let { selectionMap, groupSize } = action;
			let booking = state.get(id);
			if (booking) {
				const {
					selectedTourId: tourId,
					userFields: oldUserFields,
				} = booking;
				selectionMap = selectionMap || new Map({});
				groupSize = groupSize || 0;
				const userFields = getUserFieldsArray({
					pricing,
					tourId,
					oldUserFields,
					selectionMap,
					groupSize,
				});
				booking = booking.merge({
					selectionMap,
					groupSize,
					userFields,
				});
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_RESPONSE_DATA: {
			const { id, bookingResponse } = action;
			bookingResponse.duration = bookingResponse.bookings[0].duration;
			bookingResponse.inventoryDiscount =
				bookingResponse.bookings[0].inventoryDiscount;
			bookingResponse.inventoryLocalDate =
				bookingResponse.bookings[0].inventoryLocalDate;
			bookingResponse.inventoryLocalTime =
				bookingResponse.bookings[0].inventoryLocalTime;
			bookingResponse.freeTourInfo =
				bookingResponse.bookings[0].freeTourInfo;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set(
					'bookingResponse',
					new BookingResponse(fromJS(bookingResponse)),
				);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOKING_ID: {
			const { id, bookingResponse } = action;
			let booking = state.get(id);
			if (booking) {
				const isCombo = bookingResponse?.bookings?.length > 1;
				if (isCombo) {
					bookingResponse.bookings.forEach(bookingInfo => {
						const { tourId } = bookingInfo;
						const bookingId = getBookingId(bookingResponse, tourId);
						const comboSelections = new Map({
							[tourId]: new Map({
								bookingId,
							}),
						});
						booking = booking.mergeDeepIn(
							['comboSelections'],
							comboSelections,
						);
					});
				} else {
					const bookingId = getBookingId(bookingResponse);
					booking = booking.set('bookingId', bookingId);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_BOOK_BUTTON_LOCK: {
			const { id, status } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('isBookButtonLocked', status);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_MICROAUTH_DETAILS: {
			const { id, microauthDetails } = action.payload;
			let booking = state.get(id);
			if (booking) {
				if (microauthDetails) {
					const {
						currencySymbol,
						id: microauthId,
						microauthTransactionId,
						scale,
						status = MICROAUTH_STATUS.PENDING,
						maxAttempts,
						remainingAttempts = maxAttempts,
					} = microauthDetails;
					const microauthDetailsMap = new MicroauthDetails(
						fromJS({
							currencySymbol,
							id: microauthId || microauthTransactionId,
							scale,
							status,
							remainingAttempts,
							maxAttempts,
						}),
					);
					booking = booking.setIn(
						['microauth', 'microauthDetails'],
						microauthDetailsMap,
					);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_MICROAUTH_RESPONSE_DATA: {
			const { id, success, msg } = action;
			let booking = state.get(id);

			if (booking) {
				const verificationStatus = new MicroauthResponse(
					fromJS({
						success,
						msg,
					}),
				);
				booking = booking.setIn(
					['microauth', 'microauthVerificationStatus'],
					verificationStatus,
				);
			} else {
				throw new Error('Booking object not set');
			}

			return state.set(id, booking);
		}
		case ActionTypes.HANDLE_MICROAUTH_ATTEMPT_FAILURE: {
			const { id, status } = action.payload;
			let booking = state.get(id);

			if (booking) {
				const remainingAttempts = booking.getIn([
					'microauth',
					'microauthDetails',
					'remainingAttempts',
				]);
				if (remainingAttempts > 0) {
					booking = booking.setIn(
						['microauth', 'microauthDetails', 'remainingAttempts'],
						remainingAttempts - 1,
					);
				} else {
					booking = booking.setIn(
						['microauth', 'microauthDetails', 'status'],
						status,
					);
				}
			} else {
				throw new Error('Booking object not set');
			}

			return state.set(id, booking);
		}
		case ActionTypes.CHANGE_MICROAUTH_STATUS: {
			const { id, status } = action;
			let booking = state.get(id);

			if (booking) {
				booking = booking.setIn(
					['microauth', 'microauthDetails', 'status'],
					status,
				);
			} else {
				throw new Error('Booking object not set');
			}

			return state.set(id, booking);
		}
		case ActionTypes.SET_ITINERARY_DETAILS: {
			const { id, itineraryDetails } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('itineraryDetails', itineraryDetails);
			} else {
				throw new Error('Booking object not set');
			}
			return state.set(id, booking);
		}
		case ActionTypes.SET_INSTANT_CHECKOUT_TYPE: {
			const { id } = action;
			let booking = state.get(id);
			if (booking) {
				booking = booking.set('instantCheckout', true);
			} else {
				throw new Error('Booking object not set-');
			}
			return state.set(id, booking);
		}
		default:
			return state;
	}
};

export const checkoutExtraInformation = (
	state = new Map({ flag: false }),
	action,
) => {
	switch (action.type) {
		case ActionTypes.SET_EXTRA_INFORMATION_FLAG: {
			const { flag } = action;
			return state.merge(new Map({ flag }));
		}
		default:
			return state;
	}
};

export const seatSVGs = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SEATING_SVG: {
			const { id } = action;
			return customMergeDeep(
				state,
				state.merge(new Map({}).set(id, new Map({ isFetching: true }))),
			);
		}
		case ActionTypes.RECEIVE_SEATING_SVG: {
			const { id, svg, dataSource } = action;
			return state.merge(
				new Map({}).set(
					id,
					new Map({
						svg,
						dataSource,
						isFetching: !(dataSource === DATA_SOURCE_TYPE.API),
					}),
				),
			);
		}
		default:
			return state;
	}
};
