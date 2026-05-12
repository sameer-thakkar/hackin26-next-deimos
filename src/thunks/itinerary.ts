import { notify } from 'Components/common/notify';

import { getDateRangeForCombos } from 'Utils/bookingUtils';
import { getPatchRequest, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { write } from 'Utils/localStorageUtils';
import { error } from 'Utils/logUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { syncAndProcessSeatmapInventoryToStore } from 'Utils/seatmapUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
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
import { changePage } from 'Actions/page';

import { FIELD_NAME, PAGE_TYPE } from 'Constants/constants';

import {
	fetchAndSetCustomFieldsToPricingStore,
	fetchPricingForRange,
	fetchSeatmapInventory,
} from './pricing';
import { fetchProduct } from './product';

const syncCurrentCityInZustand = (cityCode: string | null | undefined) => {
	if (typeof window === 'undefined') {
		return;
	}

	const zStore = (window as any).__ZUSTAND_STORE__;
	zStore?.getState?.()?.changeCity?.({ cityCode });
};

const hydrateNonComboApplicationState =
	({ json, lang, piid, callback, bookingId, isPaymentPage }: any) =>
	(dispatch: any, getState: any) => {
		const {
			bookings,
			pricePayableClientCurrencyCode: clientCurrencyCode,
			pricePayableClientCurrencySymbol: clientCurrencySymbol,
			seatmapInfo: seatmapDetails,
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
		const groupData = guestNumbers.find(
			(item: any) => item.type === 'GROUP',
		);
		if (guestNumbers) {
			if (groupData) {
				groupSize = groupData.persons;
			} else {
				selectionMap = guestNumbers.reduce(
					(acc: any, item: any) => ({
						...acc,
						[item.type]: item.persons,
					}),
					{},
				);
			}
		}
		const people = { selectionMap, groupSize };
		let selectedVariantId: any;
		let paxSelections: any;
		if (bookingId) {
			const selectedBooking = bookings.find(
				({ id }: any) => Number(id) === Number(bookingId),
			);
			selectedVariantId = selectedBooking?.variantId;
			paxSelections = groupSize ? { GROUP: groupSize } : selectionMap;
		}

		let seatMapInfo: any[] | null = isPaymentPage ? null : [];
		if (isSeatmap) {
			if (isPaymentPage) {
				seatMapInfo = guestNumbers.map(
					({
						userSellingPrice: price,
						venueSeatDetail,
						venueBookableId: id,
					}: any) => ({
						currency: clientCurrencySymbol,
						id,
						price,
						seatCode: `${venueSeatDetail?.seat}${venueSeatDetail?.row}`,
						seatNumber: venueSeatDetail?.seat,
						seatRow: venueSeatDetail?.row,
						seatSection: venueSeatDetail?.section,
					}),
				);
			} else {
				seatMapInfo = seatmapDetails.map(
					({ price, row, seatCode, seatNumber, section }: any) => ({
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
		}
		const name = userDetails[0].find(
			(item: any) => item.tourUserFieldType.name === FIELD_NAME.NAME,
		).value;
		const email = userDetails[0].find(
			(item: any) => item.tourUserFieldType.name === FIELD_NAME.EMAIL,
		).value;
		const phone = userDetails[0].find(
			(item: any) => item.tourUserFieldType.name === FIELD_NAME.PHONE,
		).value;
		const couponCode = coupon ? coupon.code : null;
		write('appliedCouponCode', couponCode);
		const { fromDate, toDate } = getDateWeekRange({
			selectedDate: date,
		});

		const userFieldValues = { name, email, phone };
		dispatch(decrementAPICount());
		dispatch(resetBookingStore({ id }));
		dispatch(setItineraryDetails({ id, itineraryDetails }));
		dispatch(setBookingResponseData({ id, json: itineraryDetails }));
		dispatch(setBookingId({ id, json }));

		return Promise.all([
			...[
				isSeatmap && isPaymentPage
					? fetchSeatmapInventory({
							state: getState(),
							id,
							includeExtraCharges: true,
							date,
							time,
							currencyCode: clientCurrencyCode,
					  })
					: [],
			],
			dispatch(
				fetchProduct({
					id,
					lang,
					clientCurrencyCode,
					message: `non combo application state - server - ${piid} ${bookingId}`,
				}),
			),
			dispatch(
				fetchCalendarInventories({
					id,
					currency: clientCurrencyCode,
				}),
			),
			fetchAndSetCustomFieldsToPricingStore({
				id,
				state: getState(),
				dispatch: dispatch,
			}),
		])
			.then(response => {
				const seatmapInventory = response?.[0];

				// sync booking store with bookable values for seatmap
				if (seatmapInventory?.bookables) {
					seatMapInfo = syncAndProcessSeatmapInventoryToStore({
						bookables: seatmapInventory?.bookables,
						seatMapInfo,
					});
				}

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
				syncCurrentCityInZustand(
					getProduct(getState(), id)?.city?.code,
				);
				if (!isPaymentPage) {
					dispatch(changePage(PAGE_TYPE.BOOKING));
				}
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
						{
							id,
							tourId: Number(tourId),
							defaultSelection: true,
						},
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
				if (callback) {
					callback(json);
				}
			})
			.then(() => Promise.resolve())
			.catch(err => {
				Promise.reject(err);
			});
	};

const hydrateComboApplicationState =
	({ json, lang, piid, callback, bookingId, isPaymentPage }: any) =>
	(dispatch: any, getState: any) => {
		const {
			bookings,
			pricePayableClientCurrencyCode: clientCurrencyCode,
			coupon,
		} = json;
		const { tourGroupId: id, variantId } = bookings[0];
		let selectedVariantId: any, selectedDate: any;
		if (bookingId) {
			const selectedBooking = bookings.find(
				({ id }: any) => Number(id) === Number(bookingId),
			);
			selectedVariantId = selectedBooking?.variantId;
			selectedDate = selectedBooking?.selectedDate;
		}
		const couponCode = coupon ? coupon.code : null;
		let { fromDate, toDate } = getDateWeekRange({ selectedDate });
		if (isPaymentPage) {
			const dateRange = getDateRangeForCombos(bookings);
			fromDate = fromDate ?? dateRange?.fromDate;
			toDate = toDate ?? dateRange?.toDate;
		}
		write('appliedCouponCode', couponCode);
		const itineraryDetails = {
			...json,
			secureId: piid,
		};
		dispatch(decrementAPICount());
		dispatch(resetBookingStore({ id }));
		dispatch(setItineraryDetails({ id, itineraryDetails }));
		dispatch(setBookingResponseData({ id, json: itineraryDetails }));

		const calendarPromises = bookings.map(({ tourId }: any) =>
			dispatch(
				fetchCalendarInventories({
					id,
					currency: clientCurrencyCode,
					tourId,
				}),
			),
		);
		calendarPromises.push(
			dispatch(
				fetchCalendarInventories({ id, currency: clientCurrencyCode }),
			),
		);
		return Promise.all([
			dispatch(
				fetchProduct({
					id,
					lang,
					clientCurrencyCode,
					message: `combo application state - server - ${piid} ${bookingId}`,
				}),
			),
			fetchAndSetCustomFieldsToPricingStore({
				id,
				state: getState(),
				dispatch: dispatch,
			}),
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
						variantId: selectedVariantId ?? variantId,
					}),
				),
			)
			.then(() => {
				syncCurrentCityInZustand(
					getProduct(getState(), id)?.city?.code,
				);
				if (!isPaymentPage) {
					dispatch(changePage(PAGE_TYPE.BOOKING));
				}
				dispatch(setBookingLang({ id, lang }));
				dispatch(
					setBookingVariantId({
						id,
						variantId: variantId ? Number(variantId) : null,
					}),
				);
				bookings.forEach((booking: any) => {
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
						(item: any) => item.type === 'GROUP',
					);
					if (guestNumbers) {
						if (groupData) {
							groupSize = groupData.persons;
						} else {
							selectionMap = guestNumbers.reduce(
								(acc: any, item: any) => ({
									...acc,
									[item.type]: item.persons,
								}),
								{},
							);
						}
					}
					const people = { selectionMap, groupSize };

					const name = userDetails[0].find(
						(item: any) =>
							item.tourUserFieldType.name === FIELD_NAME.NAME,
					).value;
					const email = userDetails[0].find(
						(item: any) =>
							item.tourUserFieldType.name === FIELD_NAME.EMAIL,
					).value;
					const phone = userDetails[0].find(
						(item: any) =>
							item.tourUserFieldType.name === FIELD_NAME.PHONE,
					).value;

					const userFieldValues = {
						name,
						email,
						phone,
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
						setTourUserFieldValues({
							id,
							tourId,
							userFieldValues,
						}),
					);
				});
				dispatch(setBookingId({ id, json }));
				if (callback) {
					callback(json);
				}
			})
			.then(() => Promise.resolve())
			.catch(err => {
				Promise.reject(err);
			});
	};

const handleDataFetchError = (err: any) => (dispatch: any) => {
	dispatch(decrementAPICount());
	if (err) {
		error(err);
		notify.showNetworkError('Unable to fetch Itinerary Details');
	}
	return Promise.reject(err);
};

export const triggerItineraryRequest = async (
	piid?: string,
	includeCardDetails: boolean = false,
) => {
	const response = await fetch(
		`${getApiBaseUrl()}/api/v3/booking/itinerary/${piid}?include-card-details=${includeCardDetails}`,
	);
	return response.json();
};

export type TItineraryDetails = {
	bnpl?: {
		isEligibleForPayNow: boolean;
	};
	coupon: {
		code: string;
	} | null;
	bookings: Array<{
		bookingUserFields: Record<string, any>[];
		tourId: string;
		id: string;
		tourGroupId: number;
		itineraryExtraCharges: Array<Record<string, any>>;
		secureId: string;
	}>;
	whatsappOptIn: boolean;
	failedReason?: {
		code?: string;
		title?: string;
		message?: string;
		localisedMessage?: string;
		metadata?: null;
		traceToken?: string;
	};
};

/**
 * Creates fetchItineraryDetails function that fetches Booking info for a particular Public Itinerary Id
 * @param lang - Client Language
 * @param piid - Public Itinerary ID
 * @param callback - On Success Callback
 * @param bookingId - Calls pricing API with the variantId filter corresponding to the bookingId passed (Optional)
 */
export const fetchItineraryDetails =
	({
		lang,
		piid,
		callback,
		bookingId,
		isPaymentPage,
		includeCardDetails = false,
	}: {
		lang?: string;
		piid?: string;
		callback?: any;
		bookingId?: string;
		isPaymentPage?: boolean;
		includeCardDetails?: boolean;
	}) =>
	(dispatch: any) => {
		dispatch(incrementAPICount());
		return triggerItineraryRequest(piid, includeCardDetails)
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
						isPaymentPage,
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
	}: any) =>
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
	({
		bookingId,
		email,
		date,
		time,
		secureBookingId,
		successCallback,
		failureCallback,
	}: any) =>
	() => {
		return fetch(
			`${getApiBaseUrl()}/api/v6/booking?bookingId=${bookingId}&emailId=${email}&secureBookingId=${secureBookingId}`,
		)
			.then(response => response.json())
			.then(json => {
				const { inventoryDateTime } = json;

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
