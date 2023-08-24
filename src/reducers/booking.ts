// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';

import {
	getBookingId,
	getTourSelectionState,
	getUserFieldIndex,
	getUserFieldsArray,
	initialBookingState,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import { customMergeDeep } from 'Utils/gen';
import { getAllBookingsFromStore } from 'Utils/localStorageUtils';
import { error } from 'Utils/logUtils';
import {
	getInventoriesForTuple,
	getPeopleSelectionsFromProduct,
} from 'Utils/pricingUtils';

import { ActionTypes } from 'Actions/actions';

import {
	BOOKING_STATUS,
	DATA_SOURCE_TYPE,
	FIELD_NAME,
	MICROAUTH_STATUS,
	THUNK_ERROR_CODES,
} from 'Constants/constants';

export const bookings = (state = getAllBookingsFromStore(), action: any) => {
	switch (action.type) {
		case ActionTypes.SET_BOOKING_SLOT: {
			const { id, pricing, people } = action;
			let { time, tourId } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const {
					selectedDate,
					selectedTime: bookingTime,
					selectedTourId: bookingTourId,
					selectionMap: currentSelectionMap,
					groupSize: currentGroupSize,
					userFields: oldUserFields,
				} = booking;
				tourId = tourId || bookingTourId;
				time = time || bookingTime;
				const inventories = getInventoriesForTuple(
					{ date: selectedDate, time, tourId },
					pricing,
				);
				if (inventories) {
					let { selectionMap, groupSize } =
						getPeopleSelectionsFromProduct(
							inventories?.[0],
							pricing,
						);
					if (people?.selectionMap) {
						selectionMap = people?.selectionMap;
						groupSize = people?.groupSize;
					}
					// retain pax selections on slot change in broadway flow
					if (isBroadwayShow(id)) {
						selectionMap = currentSelectionMap;
						groupSize = currentGroupSize;
					}
					const userFields = getUserFieldsArray({
						pricing,
						tourId,
						oldUserFields,
						selectionMap,
						groupSize,
					});
					booking = {
						...booking,
						selectedTime: time,
						selectedTourId: tourId,
						selectionMap,
						groupSize,
						promoObject: {},
						userFields,
					};
				} else {
					error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_USER_FIELDS: {
			const { id, pricing } = action;
			let { time, tourId } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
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
					booking = {
						...booking,
						selectedTime: time,
						selectedTourId: tourId,
						selectionMap,
						groupSize,
						promoObject: {},
						userFields,
					};
				} else {
					error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_SEATMAP: {
			const { id, seatMapInfo } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					seatMapInfo: seatMapInfo,
				};
			} else {
				throw new Error('Booking object not set-');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_DATE: {
			const { id, date, defaultSelection } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					selectedDate: date,
					isDefaultDate: defaultSelection,
					breakup: null,
				};
				if (!date) {
					booking = {
						...booking,
						selectedTime: null,
						selectedTourId: null,
					};
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_TIME: {
			const { time, defaultSelection, id } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					selectedTime: time,
					isDefaultTime: defaultSelection,
					breakup: null,
				};
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_TOUR_ID: {
			const { id, tourId, defaultSelection } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					selectedTourId: tourId,
					isDefaultTour: defaultSelection,
					breakup: null,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_VARIANT_ID: {
			const { id, variantId, defaultSelection } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					breakup: null,
					selectedVariantId: variantId,
					isDefaultVariant: defaultSelection,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_DATE: {
			const { id, date, tourId } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				if (!booking?.comboSelections) {
					booking = {
						...booking,
						comboSelections: {},
					};
				}
				const comboSelection = {
					[tourId]: {
						selectedTourDate: date,
					},
				};
				booking = customMergeDeep(booking, {
					comboSelections: comboSelection,
				});
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_TIME: {
			const { id, time, tourId, defaultSelection } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					comboSelections: {
						...booking['comboSelections'],
						[tourId]: {
							...booking['comboSelections'][tourId],
							selectedTourTime: time,
							isDefaultTime: defaultSelection,
						},
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_SLOT: {
			const { id, tourId, pricing } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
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
						const { selectionMap, groupSize } =
							getPeopleSelectionsFromProduct(
								inventories?.[0],
								pricing,
							);
						const userFields = getUserFieldsArray({
							pricing,
							tourId,
							oldUserFields,
							selectionMap,
							groupSize,
						});
						const comboSelection = {
							[tourId]: {
								tourUserFields: userFields,
							},
						};
						booking = customMergeDeep(booking, {
							comboSelections: comboSelection,
						});
						booking = {
							...booking,
							promoObject: {},
						};
					} else {
						error(THUNK_ERROR_CODES.INVENTORY_EXPIRED);
					}
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_PEOPLE: {
			const { id, tourId, pricing } = action.payload;
			let { selectionMap, groupSize } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const tourSelections = getTourSelectionState(booking, tourId);
				if (tourSelections) {
					const { tourUserFields: oldUserFields } = tourSelections;
					selectionMap = selectionMap || {};
					groupSize = groupSize || 0;
					const userFields = getUserFieldsArray({
						pricing,
						tourId,
						oldUserFields,
						selectionMap,
						groupSize,
					});
					if (!booking?.comboSelections) {
						booking = {
							...booking,
							comboSelections: {},
						};
					}
					const comboSelection = {
						[tourId]: {
							tourSelectionMap: selectionMap,
							tourGroupSize: groupSize,
						},
					};
					booking = customMergeDeep(booking, {
						comboSelections: comboSelection,
					});
					booking = {
						...booking,

						comboSelections: {
							...booking['comboSelections'],

							[tourId]: {
								...booking['comboSelections'][tourId],
								tourUserFields: userFields,
							},
						},
					};
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_ORDERING: {
			const { id } = action;
			const { tourOrdering } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					tourOrdering: tourOrdering,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_AUTO_APPLIED_COUPON: {
			const { id } = action;
			const { couponCode } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					autoAppliedCoupon: couponCode,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_LANG: {
			const { id, lang = 'en' } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					language: lang,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_ITINERARY_COMMENT: {
			const { id, comment } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					itineraryComment: comment,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.MAKING_BOOKING: {
			const { id } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,

					bookingResponse: {
						...booking['bookingResponse'],
						status: BOOKING_STATUS.PENDING,
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.REQUEST_USER_ACTION: {
			const { id } = action;
			let booking = (state as any)?.[id];
			if (booking) {
				booking = {
					...booking,
					bookingResponse: {
						...booking['bookingResponse'],
						status: '',
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.MADE_BOOKING: {
			const { id, status } = action; // const {id, json, status} = action;
			// TODO: parse json and update
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,

					bookingResponse: {
						...booking['bookingResponse'],
						status: status,
					},
				}; // Do failed based on parsing
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_USER_DETAILS: {
			const { id, userDetails } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					userFields: userDetails,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_USER_DETAILS: {
			const { id, tourId, userDetails } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const comboSelections = {
					[tourId]: {
						tourUserFields: userDetails,
					},
				};
				booking = customMergeDeep(booking, { comboSelections });
				booking = {
					...booking,
					userFields: userDetails,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_COUNTRY_DIAL_CODE: {
			const { id, code } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					countryDialCode: code,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_USER_FIELD_VALUES: {
			const { id, userFieldValues } = action;
			const { name, email, phone } = userFieldValues;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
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
				let updatedUserFields = cloneDeep(userFields);
				updatedUserFields[0][nameIndex].value = name;
				updatedUserFields[0][emailIndex].value = email;
				updatedUserFields[0][phoneIndex].value = phone;
				booking = {
					...booking,
					userFields: updatedUserFields,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_TOUR_USER_FIELD_VALUES: {
			const { id, tourId, userFieldValues } = action;
			const { name, email, phone } = userFieldValues;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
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
				let updatedUserFields = cloneDeep(userFields);
				updatedUserFields[0][nameIndex].value = name;
				updatedUserFields[0][emailIndex].value = email;
				updatedUserFields[0][phoneIndex].value = phone;
				const comboSelections = {
					[tourId]: {
						tourUserFields: updatedUserFields,
					},
				};
				booking = customMergeDeep(booking, { comboSelections });
				booking = {
					...booking,
					userFields: updatedUserFields,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.FETCHING_BREAKUP: {
			const { id, promoCode, timestamp } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const promoObject = {
					isApplied: false,
					promoCode,
					appliedPromoCode: promoCode,
					couponType: booking.promoObject?.couponType,
				};
				booking = {
					...booking,
					promoObject: promoObject,
				};
				booking = {
					...booking,
					fetchingBreakup: true,
					breakupFetchTimestamp: timestamp,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.FETCHED_BREAKUP: {
			const { id, couponCode, breakup, selectedVariantId } = action;
			const { usingCoupon, appliedCoupon } = breakup;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			const isLatestFetchData =
				action.timestamp >= booking?.breakupFetchTimestamp;
			if (booking) {
				if (!isLatestFetchData) {
					return state;
				}
				const { breakup: previousBreakup } = booking;
				const promoObject = {
					promoCode: couponCode || appliedCoupon?.code,
					appliedPromoCode: couponCode || appliedCoupon?.code,
					isApplied: usingCoupon,
					shallApplyPromoCode: false,
					couponType: appliedCoupon?.discountType,
				};
				const breakupObject = breakup;
				const finalBreakupObject = {
					...(previousBreakup && { ...previousBreakup }),
					[String(selectedVariantId)]: breakupObject,
				};
				booking = {
					...booking,
					breakup: finalBreakupObject,
					promoObject: promoObject,
					fetchingBreakup: false,
				};
			} else {
				throw new Error(`Booking object not set`);
			}
			return {
				...state,
				[id]: booking,
			};
		}

		case ActionTypes.SET_PROMO_CODE: {
			const { id, promoCode } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,

					promoObject: {
						...booking['promoObject'],
						promoCode: promoCode,
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.APPLY_PROMO_CODE: {
			const { id } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,

					promoObject: {
						...booking['promoObject'],
						shallApplyPromoCode: true,
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_STAGE: {
			const { id, stage } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					stage: stage,
				};
			} else {
				throw new Error('Booking object not set');
			}

			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.RESET_BOOKING: {
			const { id } = action;
			const booking = {
				...initialBookingState,
				id: Number(id),
			};
			return {
				...state,
				[String(id)]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_PEOPLE: {
			const { id, pricing } = action;
			let { selectionMap, groupSize } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const { selectedTourId: tourId, userFields: oldUserFields } =
					booking;
				selectionMap = selectionMap || {};
				groupSize = groupSize || 0;
				const userFields = getUserFieldsArray({
					pricing,
					tourId,
					oldUserFields,
					selectionMap,
					groupSize,
				});
				booking = {
					...booking,
					selectionMap,
					groupSize,
					userFields,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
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
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					bookingResponse: bookingResponse,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOKING_ID: {
			const { id, bookingResponse } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const isCombo = bookingResponse?.bookings?.length > 1;
				if (isCombo) {
					bookingResponse.bookings.forEach((bookingInfo: any) => {
						const { tourId } = bookingInfo;
						const bookingId = getBookingId(bookingResponse, tourId);
						const comboSelections = {
							[tourId]: {
								bookingId,
							},
						};
						booking = customMergeDeep(booking, { comboSelections });
					});
				} else {
					// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
					const bookingId = getBookingId(bookingResponse);
					booking = {
						...booking,
						bookingId: bookingId,
					};
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_BOOK_BUTTON_LOCK: {
			const { id, status } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					isBookButtonLocked: status,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}

		case ActionTypes.SET_PAYMENT_ERROR: {
			const { id, error } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					paymentError: error,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}

		case ActionTypes.SET_FINGERPRINT_DETAILS: {
			const { id, details } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					fingerprintVisitorDetails: details,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}

		case ActionTypes.SET_MICROAUTH_DETAILS: {
			const { id, microauthDetails } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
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
					const microauthDetailsMap = {
						currencySymbol,
						id: microauthId || microauthTransactionId,
						scale,
						status,
						remainingAttempts,
						maxAttempts,
					};
					booking = {
						...booking,

						microauth: {
							...booking['microauth'],
							microauthDetails: microauthDetailsMap,
						},
					};
				}
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_MICROAUTH_RESPONSE_DATA: {
			const { id, success, msg } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];

			if (booking) {
				const verificationStatus = {
					success,
					msg,
				};
				booking = {
					...booking,

					microauth: {
						...booking['microauth'],
						microauthVerificationStatus: verificationStatus,
					},
				};
			} else {
				throw new Error('Booking object not set');
			}

			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.HANDLE_MICROAUTH_ATTEMPT_FAILURE: {
			const { id, status } = action.payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];

			if (booking) {
				const remainingAttempts =
					booking?.microauth?.microauthDetails?.remainingAttempts;
				if (remainingAttempts > 0) {
					booking = {
						...booking,

						microauth: {
							...booking['microauth'],

							microauthDetails: {
								...booking['microauth']['microauthDetails'],
								remainingAttempts: remainingAttempts - 1,
							},
						},
					};
				} else {
					booking = {
						...booking,

						microauth: {
							...booking['microauth'],

							microauthDetails: {
								...booking['microauth']['microauthDetails'],
								status: status,
							},
						},
					};
				}
			} else {
				throw new Error('Booking object not set');
			}

			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.CHANGE_MICROAUTH_STATUS: {
			const { id, status } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];

			if (booking) {
				booking = {
					...booking,

					microauth: {
						...booking['microauth'],

						microauthDetails: {
							...booking['microauth']['microauthDetails'],
							status: status,
						},
					},
				};
			} else {
				throw new Error('Booking object not set');
			}

			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_ITINERARY_DETAILS: {
			const { id, itineraryDetails } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					itineraryDetails: itineraryDetails,
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_INSTANT_CHECKOUT_TYPE: {
			const { id } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					instantCheckout: true,
				};
			} else {
				throw new Error('Booking object not set-');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.SET_PROMO_CODE_ERROR: {
			const {
				payload: { id, variantBreakup, variantId },
			} = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (!booking) {
				throw new Error('Booking object not set-');
			}
			return {
				...state,
				[id]: {
					...booking,
					breakup: {
						...booking.breakup,
						[variantId]: {
							...booking.breakup?.[variantId],
							...variantBreakup,
						},
					},
					fetchingBreakup: false,
				},
			};
		}
		case ActionTypes.REQUEST_RESERVE_SESSION_KEY:
			const { id, selectedVariantId } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const fetchingStateForId =
					booking.reserveSessions?.isFetching?.[String(id)];
				booking = {
					...booking,
					reserveSessions: {
						isFetching: {
							...booking.reserveSessions?.isFetching,
							[String(id)]: selectedVariantId
								? {
										...fetchingStateForId,
										[String(selectedVariantId)]: true,
								  }
								: true,
						},
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		case ActionTypes.RECEIVE_RESERVE_SESSION_KEY: {
			const { id, selectedVariantId, payload } = action;
			const { sessionId, sessionExpiry, seats } = payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			let booking = state?.[id];
			if (booking) {
				const fetchingStateForId =
					booking.reserveSessions?.isFetching?.[String(id)];
				booking = {
					...booking,
					reserveSessions: {
						isFetching: {
							...booking.reserveSessions?.isFetching,
							[String(id)]: selectedVariantId
								? {
										...fetchingStateForId,
										[String(selectedVariantId)]: false,
								  }
								: false,
						},
						sessions: {
							[String(id)]: {
								[String(selectedVariantId)]: {
									sessionId,
									sessionExpiry,
									seats,
								},
							},
						},
					},
				};
			} else {
				throw new Error('Booking object not set');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.REQUEST_COMBO_UPSELL_DATA: {
			const {
				payload: { id, tourId },
			} = action;

			// @ts-expect-error TS(7053)
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					comboUpsell: {
						status: {
							isFetching: {
								[tourId]: true,
							},
						},
					},
				};
			} else {
				throw new Error('Booking object not set-');
			}
			return {
				...state,
				[id]: booking,
			};
		}
		case ActionTypes.RECEIVE_COMBO_UPSELL_DATA: {
			const {
				payload: { id, tourId, comboUpsellData },
			} = action;

			// @ts-expect-error TS(7053)
			let booking = state?.[id];
			if (booking) {
				booking = {
					...booking,
					comboUpsell: {
						//TGID is handled at the top - effectively a combination of TGID + TID
						data: {
							[tourId]: comboUpsellData,
						},
						status: {
							isFetching: {
								[tourId]: false,
							},
						},
					},
				};
			} else {
				throw new Error('Booking object not set-');
			}
			return {
				...state,
				[id]: booking,
			};
		}

		default:
			return state;
	}
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const checkoutExtraInformation = (state = { flag: false }, action) => {
	switch (action.type) {
		case ActionTypes.SET_EXTRA_INFORMATION_FLAG: {
			const { flag } = action;
			return {
				...state,
				flag,
			};
		}
		default:
			return state;
	}
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const seatSVGs = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SEATING_SVG: {
			const { id } = action;
			return {
				...state,
				[id]: { isFetching: true },
			};
		}
		case ActionTypes.RECEIVE_SEATING_SVG: {
			const { id, svg, dataSource } = action;
			return {
				...state,
				[id]: {
					svg,
					dataSource,
					isFetching: !(dataSource === DATA_SOURCE_TYPE.API),
				},
			};
		}
		default:
			return state;
	}
};
