import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { fetchProduct } from './product';
import { fetchPricingForRange } from './pricing';
import { fetchCities } from './city';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';
import {
	resetBookingStore,
	setBookingDate,
	setBookingId,
	setBookingLang,
	setBookingPeople,
	setBookingResponseData,
	setBookingSeatMap,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setItineraryDetails,
	setTourDate,
	setTourPeople,
	setTourSlot,
	setTourTime,
	setTourUserFieldValues,
	setUserFieldValues,
} from 'Actions/booking';
import { error } from 'Utils/logUtils';
import { notify } from 'Components/common/notify';
import {
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	PAGE_TYPE,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { setMicroauthDetails } from 'Actions/microauth';
import { write } from 'Utils/localStorageUtils';
import { changeCity } from 'Actions/city';
import { getPatchRequest, getPostRequest } from 'Utils/fetchUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { fetchCalendarInventories } from 'Thunks/calendar';

const hydrateNonComboApplicationState =
	({ json, lang, piid, callback, bookingId }) =>
	(dispatch, getState) => {
		const {
			bookings,
			pricePayableClientCurrencyCode: clientCurrencyCode,
			pricePayableClientCurrencySymbol: clientCurrencySymbol,
			seatmapInfo: seatmapDetails,
			microauthDetails,
			coupon,
		} = json;
		const {
			tourGroupId: id,
			variantId,
			tourId,
			inventoryLocalDate: date,
			inventoryLocalTime: time,
			guestNumbers,
			bookingUserFields: userDetails,
			seatmap: isSeatmap,
			cashbackProduct,
		} = bookings[0];
		const itineraryDetails = {
			...json,
			secureId: piid,
			totalCashback: cashbackProduct,
		};
		let selectionMap = {};
		let groupSize = 0;
		const groupData = guestNumbers.find(item => item.type === 'GROUP');
		if (guestNumbers) {
			if (groupData) {
				groupSize = groupData.persons;
			} else {
				selectionMap = guestNumbers.reduce(
					(acc, item) => ({ ...acc, [item.type]: item.persons }),
					{},
				);
			}
		}
		const people = { selectionMap, groupSize };
		let selectedVariantId;
		let paxSelections;
		if (bookingId) {
			const selectedBooking = bookings.find(
				({ id }) => Number(id) === Number(bookingId),
			);
			selectedVariantId = selectedBooking?.variantId;
			paxSelections = groupSize ? { GROUP: groupSize } : selectionMap;
		}

		let seatMapInfo = [];
		if (isSeatmap) {
			seatMapInfo = seatmapDetails.map(
				({ price, row, seatCode, seatNumber, section }) => ({
					currency: clientCurrencySymbol,
					id: `SE-${section}-${row}-${seatNumber}`,
					price,
					seatCode,
					seatNumber,
					seatRow: row,
					seatSection: section,
				}),
			);
		}
		const name = userDetails[0].find(
			item => item.tourUserFieldType.name === FIELD_NAME.NAME,
		).value;
		const email = userDetails[0].find(
			item => item.tourUserFieldType.name === FIELD_NAME.EMAIL,
		).value;
		const phone = userDetails[0].find(
			item => item.tourUserFieldType.name === FIELD_NAME.PHONE,
		).value;
		const gifteeEmailAddress =
			userDetails[0].find(
				item => item.name === GIFT_CARD_USER_FIELDS.EMAIL,
			) &&
			userDetails[0].find(
				item => item.name === GIFT_CARD_USER_FIELDS.EMAIL,
			).value;
		const couponCode = coupon ? coupon.code : null;
		write('appliedCouponCode', couponCode);
		const { fromDate, toDate } = getDateWeekRange({ selectedDate: date });

		const userFieldValues = { name, email, phone, gifteeEmailAddress };
		dispatch(decrementAPICount());
		dispatch(resetBookingStore({ id }));
		dispatch(setItineraryDetails({ id, itineraryDetails }));
		dispatch(setBookingResponseData({ id, json: itineraryDetails }));
		dispatch(setBookingId({ id, json }));

		return Promise.all([
			dispatch(fetchProduct({ id, lang, clientCurrencyCode })),
			dispatch(fetchCities()),
			dispatch(
				fetchCalendarInventories({ id, currency: clientCurrencyCode }),
			),
		])
			.then(() => {
				// Fetching Price Separately since its dependent on Product.
				return dispatch(
					fetchPricingForRange({
						fromDate,
						toDate,
						selectedDate: date,
						productId: id,
						paxSelections,
						lang,
						variantId: selectedVariantId,
					}),
				);
			})
			.then(() => {
				dispatch(
					changeCity({
						cityCode: getProduct(getState(), id)?.city?.code,
					}),
				);
				dispatch(changePage(PAGE_TYPE.BOOKING));
				dispatch(setBookingLang({ id, lang }));
				dispatch(
					setBookingDate({ id, date, defaultSelection: true }, false),
				);
				dispatch(
					setBookingTime({ id, time, defaultSelection: true }, false),
				);
				dispatch(
					setBookingVariantId(
						{
							id,
							variantId: Number(variantId),
							defaultSelection: true,
						},
						false,
					),
				);
				dispatch(
					setBookingTourId(
						{ id, tourId: Number(tourId), defaultSelection: true },
						false,
					),
				);
				dispatch(
					setBookingPeople(
						{
							id,
							pricing: getPricing(getState(), id),
							people,
							defaultSelection: true,
						},
						false,
					),
				);
				dispatch(setUserFieldValues({ id, userFieldValues }));
				dispatch(setBookingSeatMap({ id, seatMapInfo }));
				dispatch(setMicroauthDetails({ id, microauthDetails }));
				if (callback) {
					callback();
				}
			})
			.then(() => Promise.resolve())
			.catch(err => {
				Promise.reject(err);
			});
	};

const hydrateComboApplicationState =
	({ json, lang, piid, callback, bookingId }) =>
	(dispatch, getState) => {
		const {
			bookings,
			pricePayableClientCurrencyCode: clientCurrencyCode,
			microauthDetails,
			coupon,
		} = json;
		const { tourGroupId: id, variantId } = bookings[0];
		let selectedVariantId, selectedDate;
		if (bookingId) {
			const selectedBooking = bookings.find(
				({ id }) => Number(id) === Number(bookingId),
			);
			selectedVariantId = selectedBooking?.variantId;
			selectedDate = selectedBooking?.selectedDate;
		}
		const couponCode = coupon ? coupon.code : null;
		const { fromDate, toDate } = getDateWeekRange({ selectedDate });
		write('appliedCouponCode', couponCode);
		const itineraryDetails = {
			...json,
			secureId: piid,
		};
		dispatch(decrementAPICount());
		dispatch(resetBookingStore({ id }));
		dispatch(setItineraryDetails({ id, itineraryDetails }));
		dispatch(setBookingResponseData({ id, json: itineraryDetails }));

		const calendarPromises = bookings.map(({ tourId }) =>
			dispatch(
				fetchCalendarInventories({
					id,
					currency: clientCurrencyCode,
					tourId,
				}),
			),
		);
		return Promise.all([
			dispatch(fetchProduct({ id, lang, clientCurrencyCode })),
			dispatch(fetchCities()),
			...calendarPromises,
		])
			.then(() =>
				// Fetching Price Separately since its dependent on Product.
				dispatch(
					fetchPricingForRange({
						fromDate,
						toDate,
						selectedDate,
						productId: id,
						lang,
						variantId: selectedVariantId,
					}),
				),
			)
			.then(() => {
				dispatch(
					changeCity({
						cityCode: getProduct(getState(), id)?.city?.code,
					}),
				);
				dispatch(changePage(PAGE_TYPE.BOOKING));
				dispatch(setBookingLang({ id, lang }));
				dispatch(
					setBookingVariantId({ id, variantId: Number(variantId) }),
				);
				bookings.forEach(booking => {
					const {
						tourId,
						inventoryLocalDate: date,
						inventoryLocalTime: time,
						guestNumbers,
						bookingUserFields: userDetails,
					} = booking;
					const pricing = getPricing(getState(), id);
					let selectionMap = {};
					let groupSize = 0;
					const groupData = guestNumbers.find(
						item => item.type === 'GROUP',
					);
					if (guestNumbers) {
						if (groupData) {
							groupSize = groupData.persons;
						} else {
							selectionMap = guestNumbers.reduce(
								(acc, item) => ({
									...acc,
									[item.type]: item.persons,
								}),
								{},
							);
						}
					}
					const people = { selectionMap, groupSize };

					const name = userDetails[0].find(
						item => item.tourUserFieldType.name === FIELD_NAME.NAME,
					).value;
					const email = userDetails[0].find(
						item =>
							item.tourUserFieldType.name === FIELD_NAME.EMAIL,
					).value;
					const phone = userDetails[0].find(
						item =>
							item.tourUserFieldType.name === FIELD_NAME.PHONE,
					).value;
					const gifteeEmailAddress =
						userDetails[0].find(
							item => item.name === GIFT_CARD_USER_FIELDS.EMAIL,
						) &&
						userDetails[0].find(
							item => item.name === GIFT_CARD_USER_FIELDS.EMAIL,
						).value;

					const userFieldValues = {
						name,
						email,
						phone,
						gifteeEmailAddress,
					};

					dispatch(
						setTourDate(
							{ id, date, tourId, defaultSelection: true },
							false,
						),
					);
					dispatch(
						setTourTime(
							{ id, time, tourId, defaultSelection: true },
							false,
						),
					);
					dispatch(
						setTourSlot({
							id,
							tourId,
							time,
							pricing,
						}),
					);
					dispatch(
						setTourPeople(
							{
								id,
								tourId,
								pricing,
								people,
							},
							false,
						),
					);
					dispatch(
						setTourUserFieldValues({ id, tourId, userFieldValues }),
					);
				});
				dispatch(setBookingId({ id, json }));
				dispatch(setMicroauthDetails({ id, microauthDetails }));
				if (callback) {
					callback();
				}
			})
			.then(() => Promise.resolve())
			.catch(err => {
				Promise.reject(err);
			});
	};

const handleDataFetchError = err => dispatch => {
	dispatch(decrementAPICount());
	if (err) {
		error(err);
		notify.showNetworkError('Unable to fetch Itinerary Details');
	}
	return Promise.reject(err);
};

/**
 * Creates fetchItineraryDetails function that fetches Booking info for a particular Public Itinerary Id
 * @param lang - Client Language
 * @param piid - Public Itinerary Id
 * @param callback - On Success Callback
 * @param bookingId - Calls pricing API with the variantId filter corresponding to the bookingId passed (Optional)
 * @param microauthDetailsRequired - Tells the API if fetching the microauth details is required or not (Optional param that defaults to true)
 */
export const fetchItineraryDetails =
	({ lang, piid, callback, bookingId, microauthDetailsRequired = true }) =>
	dispatch => {
		dispatch(incrementAPICount());
		return fetch(
			`${getApiBaseUrl()}/api/v3/booking/itinerary/${piid}?microauthDetailsRequired=${microauthDetailsRequired}`,
		)
			.then(response => response.json())
			.then(json => {
				const { bookings } = json;
				const isCombo = bookings.length > 1;
				const hydrateApplicationState = isCombo
					? hydrateComboApplicationState
					: hydrateNonComboApplicationState;
				return dispatch(
					hydrateApplicationState({
						json,
						lang,
						piid,
						callback,
						bookingId,
					}),
				);
			})
			.catch(err => dispatch(handleDataFetchError(err)));
	};

export const confirmAlternateSlot =
	({
		bookingId,
		token,
		piid,
		date,
		time,
		successCallback,
		failureCallback,
	}) =>
	() => {
		const requestData = getPatchRequest({
			piid,
			inventoryDate: date,
			inventoryTime: time,
		});

		return fetch(
			`${getApiBaseUrl()}/api/v5/booking/${bookingId}?token=${token}`,
			requestData,
		)
			.then(() => {
				if (successCallback) successCallback();
			})
			.catch(err => {
				if (err) {
					error(err);
					notify.showNetworkError(err);
				}
				if (failureCallback) failureCallback();
			});
	};

export const rescheduleBooking =
	({ bookingId, email, date, time, successCallback, failureCallback }) =>
	() => {
		return fetch(
			`${getApiBaseUrl()}/api/v5/booking/${bookingId}?emailId=${email}`,
		)
			.then(response => response.json())
			.then(json => {
				const { secureBookingId, inventoryDateTime } = json;

				const inventoryTimezoneString = inventoryDateTime.slice(19);

				const url = `${getApiBaseUrl()}/api/v5/booking/${bookingId}/reschedule`;
				const requestData = getPostRequest({
					secureBookingId,
					newInventoryDateTime: `${date}T${time}${inventoryTimezoneString}`,
				});

				return fetch(url, requestData)
					.then(() => {
						if (successCallback) successCallback();
					})
					.catch(err => {
						if (err) {
							error(err);
							notify.showNetworkError(err);
						}
						if (failureCallback) failureCallback();
					});
			})
			.catch(err => {
				if (err) {
					error(err);
					notify.showNetworkError(err);
					if (failureCallback) failureCallback();
				}
			});
	};
