import { List, Map } from 'immutable';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { fetchProduct } from './product';
import { fetchPricing } from './pricing';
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
	setItineraryDetails,
	setUserFieldValues,
} from 'Actions/booking';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Components/common/notify';
import {
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	PAGE_TYPE,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import StateUtils from 'Utils/stateUtils';
import { setMicroauthDetails } from 'Actions/microauth';
import LocalStore from 'Utils/localStoreUtils';
import { changeCity } from 'Actions/city';

const hydrateApplicationState = ({ json, lang, piid, callback }) => (
	dispatch,
	getState,
) => {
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
		tourId: variantId,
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
	let selectionMap = new Map({});
	let groupSize = 0;
	const groupData = guestNumbers.find(item => item.type === 'GROUP');
	if (guestNumbers) {
		if (groupData) {
			groupSize = groupData.persons;
		} else {
			selectionMap = new Map(
				guestNumbers.reduce(
					(acc, item) => ({ ...acc, [item.type]: item.persons }),
					{},
				),
			);
		}
	}
	const people = { selectionMap, groupSize };

	let seatMapInfo = new List([]);
	if (isSeatmap) {
		seatMapInfo = new List(
			seatmapDetails.map(
				({ price, row, seatCode, seatNumber, section }) => ({
					currency: clientCurrencySymbol,
					id: `SE-${section}-${row}-${seatNumber}`,
					price,
					seatCode,
					seatNumber,
					seatRow: row,
					seatSection: section,
				}),
			),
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
		userDetails[0].find(item => item.name === GIFT_CARD_USER_FIELDS.EMAIL)
			.value;
	const couponCode = coupon ? coupon.code : null;
	LocalStore.write('appliedCouponCode', couponCode);

	const userFieldValues = { name, email, phone, gifteeEmailAddress };
	dispatch(decrementAPICount());
	dispatch(resetBookingStore({ id }));
	dispatch(setItineraryDetails({ id, itineraryDetails }));
	dispatch(setBookingResponseData({ id, json: itineraryDetails }));
	dispatch(setBookingId({ id, json }));

	return Promise.all([
		dispatch(fetchProduct({ id, lang, clientCurrencyCode })),
		dispatch(
			fetchPricing({ productId: id, lang, inventoryDateLimit: false }),
		),
		dispatch(fetchCities()),
	])
		.then(() => {
			dispatch(
				changeCity({
					cityCode: StateUtils.getProduct(getState(), id).getIn([
						'city',
						'code',
					]),
				}),
			);
			dispatch(changePage(PAGE_TYPE.BOOKING));
			dispatch(setBookingLang({ id, lang }));
			dispatch(setBookingDate({ id, date }));
			dispatch(setBookingTime({ id, time }));
			dispatch(setBookingTourId({ id, tourId: Number(variantId) }));
			dispatch(
				setBookingPeople({
					id,
					pricing: StateUtils.getPricing(getState(), id),
					people,
				}),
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

const handleDataFetchError = err => dispatch => {
	dispatch(decrementAPICount());
	if (err) {
		LogUtils.error(err);
		notify.showNetworkError('Unable to fetch Itinerary Details');
	}
	return Promise.reject();
};

/**
 * Creates fetchItineraryDetails function that fetches Booking info for a particular Public Itinerary Id
 * @param lang - Client Language
 * @param piid - Public Itinerary Id
 * @param callback - On Success Callback
 */
export const fetchItineraryDetails = (lang, piid, callback) => dispatch => {
	dispatch(incrementAPICount());
	return fetch(`${getApiBaseUrl()}/api/v3/booking/itinerary/${piid}`)
		.then(response => response.json())
		.then(json =>
			dispatch(hydrateApplicationState({ json, lang, piid, callback })),
		)
		.catch(err => dispatch(handleDataFetchError(err)));
};
