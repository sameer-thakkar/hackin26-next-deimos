import { COOKIE } from 'Constants/constants';
import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import {
	getDefaultPaxTypeMap,
	getValidatedTourTime,
	validateLiveInventoryFromCache,
} from './bookingFlowUtils';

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

	it('utility > getDefaultPaxTypeMap', () => {
		const generalPaxType = {
			priceProfileType: 'PER_PERSON',
			persons: [
				{
					type: 'GENERAL',
				},
			],
		};
		const adultPaxType = {
			priceProfileType: 'PER_PERSON',
			persons: [
				{
					type: 'ADULT',
				},
				{
					type: 'CHILD',
				},
			],
			groups: [],
		};

		const groupPaxType = {
			priceProfileType: 'PER_GROUP',
			persons: [],
			groups: [
				{
					type: 'GROUP',
					retailPrice: 492589,
					listingPrice: 492589,
					discount: 0,
					people: 12,
				},
			],
		};

		const unavailablePaxType = {
			persons: [],
			groups: [],
			priceProfileType: 'FAULTY',
		};

		expect(getDefaultPaxTypeMap(generalPaxType)).toEqual({ GENERAL: 2 });
		expect(getDefaultPaxTypeMap(adultPaxType)).toEqual({ ADULT: 2 });
		expect(getDefaultPaxTypeMap(groupPaxType)).toEqual({ GROUP: 2 });
		expect(getDefaultPaxTypeMap(unavailablePaxType)).toEqual({ ADULT: 2 });
	});

	it('utility > getValidatedTourTime', () => {
		const mockedPricing =
			initialStateForSelectMultiDate.pricingStore.byProductId['9379'];

		expect(
			getValidatedTourTime({
				pricing: mockedPricing,
				tourId: '17000',
				selectedDate: '2023-09-25',
				selectedTime: '09:30:00',
			}),
		).toEqual('09:30:00');

		expect(
			getValidatedTourTime({
				pricing: mockedPricing,
				tourId: '17000',
				selectedDate: '2023-09-22',
				selectedTime: 'FLEXIBLE_START_TIME',
			}),
		).toEqual('19:00:00');
	});
});
