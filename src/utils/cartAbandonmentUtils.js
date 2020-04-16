import { STORE_ENTITY_TYPE } from 'Constants/constants';
import SessionStorageUtils from './sessionStoreUtil';
import {
	getCustomFieldEmail,
	getCustomFieldName,
	getCustomFieldPhone,
} from './userFieldUtils';
import { checkEmail, checkPhone } from './validationUtils';
import { getPostRequest } from './fetchUtils';
import LogUtils from './logUtils';
import { getSmartLookUrl } from './smartLookUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

class CartAbandonmentUtils {
	static markTrackerEnabled = () =>
		SessionStorageUtils.write(
			STORE_ENTITY_TYPE.CART_ABANDONMENT_TRACKER,
			'online',
		);

	static isTrackerAlreadyEnabled = () =>
		SessionStorageUtils.read(STORE_ENTITY_TYPE.CART_ABANDONMENT_TRACKER) ===
		'online';

	static extractDetailsFromBooking(booking) {
		return {
			email: getCustomFieldEmail(booking),
			phoneNumber: getCustomFieldPhone(booking),
			name: getCustomFieldName(booking),
			productId: booking.get('id'),
		};
	}

	static isSufficientDetailsPresent(booking) {
		const { email, phoneNumber } = this.extractDetailsFromBooking(booking);
		return checkEmail(email) && checkPhone(phoneNumber);
	}

	static reportUserForTracking(booking) {
		const details = this.extractDetailsFromBooking(booking);
		details.startTime = new Date().toISOString();
		details.fullStoryUrl = getSmartLookUrl();
		const request = getPostRequest(details);

		return fetch(
			`${getApiBaseUrl()}/api/v2/event/cart-abandonment/track/user`,
			request,
		)
			.then(response => response.json())
			.catch(err => {
				LogUtils.log(err);
			});
	}
	// TODO: Report abandonment details to backend
}
export default CartAbandonmentUtils;
