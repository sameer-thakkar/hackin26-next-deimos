import { COOKIE } from 'Constants/constants';

import { validateLiveInventoryFromCache } from './bookingFlowUtils';

describe('test > bookingFlowUtils', () => {
	it('utility > validateLiveInventoryFromCache', () => {
		const pushValueToMockedCookie = (value: string) => ({
			[COOKIE.LIVE_INVENTORY]: value,
		});
		let cookies = pushValueToMockedCookie('');
		expect(validateLiveInventoryFromCache(cookies, '9379')).toBeFalsy();

		cookies = pushValueToMockedCookie('9379');
		expect(validateLiveInventoryFromCache(cookies, '9379')).toBeTruthy();

		cookies = pushValueToMockedCookie('6732-9379');
		expect(validateLiveInventoryFromCache(cookies, '6732')).toBeTruthy();
		expect(validateLiveInventoryFromCache(cookies, '9379')).toBeTruthy();
		expect(validateLiveInventoryFromCache(cookies, '1111')).toBeFalsy();
	});
});
