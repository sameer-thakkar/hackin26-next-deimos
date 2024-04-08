import { COOKIE, FLEXIBLE_START_TIME } from 'Constants/constants';
import {
	initialStateForSelect,
	initialStateForSelectMultiDate,
} from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';
import { flexiTimePricingStore } from 'Constants/mocks/pricingStore/flexiTimePricingStore';
import { singleSlotPricingStore } from 'Constants/mocks/pricingStore/singleSlotPricingStore';

import {
	getDefaultPaxTypeMap,
	getValidatedTourTime,
	hasValidPax,
	hasValidTime,
	hasValidTourDate,
	hasValidTourTime,
	hasValidTourUnderTime,
	isComboVariantFromProduct,
	isFlexiProduct,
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
				selectedTime: FLEXIBLE_START_TIME,
			}),
		).toEqual('19:00:00');
	});

	it('utility > isComboVariantFromProduct', () => {
		const singleVariantComboProduct =
			comboBookingStore.productStore.byId['18020'];
		const nonComboMultiVariantProduct =
			initialStateForSelect.productStore.byId['9379'];
		expect(
			isComboVariantFromProduct(singleVariantComboProduct, 34449),
		).toEqual(true);
		expect(
			isComboVariantFromProduct(singleVariantComboProduct, 123),
		).toEqual(false);
		expect(
			isComboVariantFromProduct(nonComboMultiVariantProduct, 25073),
		).toEqual(false);
	});

	it('utility > hasValidTourTime', () => {
		expect(
			hasValidTourTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'09:30:00',
				'17000',
			),
		).toEqual(true);
		// invalid date
		expect(
			hasValidTourTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2021-09-25',
				'09:30:00',
				'17000',
			),
		).toEqual(false);
		// invalid time
		expect(
			hasValidTourTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'21:30:00',
				'17000',
			),
		).toEqual(false);
		// invalid tour id
		expect(
			hasValidTourTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'09:30:00',
				'1111',
			),
		).toEqual(false);
		// flexi
		expect(
			hasValidTourTime(
				flexiTimePricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				FLEXIBLE_START_TIME,
				'1111',
			),
		).toEqual(true);
	});

	it('utility > hasValidTourUnderTime', () => {
		expect(
			hasValidTourUnderTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'09:30:00',
				'17000',
			),
		).toEqual(true);
		// invalid date
		expect(
			hasValidTourUnderTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2021-09-25',
				'09:30:00',
				'17000',
			),
		).toEqual(false);
		// invalid time
		expect(
			hasValidTourUnderTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'21:30:00',
				'17000',
			),
		).toEqual(false);
		// invalid tour id
		expect(
			hasValidTourUnderTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'09:30:00',
				'1111',
			),
		).toEqual(false);
		// flexi
		expect(
			hasValidTourUnderTime(
				flexiTimePricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				FLEXIBLE_START_TIME,
				'1111',
			),
		).toEqual(false);
	});

	it('utility > hasValidTourDate', () => {
		expect(
			hasValidTourDate(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
			),
		).toEqual(true);
		expect(
			hasValidTourDate(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2021-09-25',
			),
		).toEqual(false);
	});

	it('utility > isFlexiProduct', () => {
		expect(
			isFlexiProduct(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
			),
		).toEqual(false);
		expect(
			isFlexiProduct(
				flexiTimePricingStore.pricingStore.byProductId['9379'],
			),
		).toEqual(true);
	});

	it('utility > hasValidPax', () => {
		expect(
			hasValidPax({
				groupSize: 0,
				selectionMap: {
					ADULT: 5,
					CHILD: 3,
				},
			}),
		).toBeTruthy();
		expect(
			hasValidPax({
				groupSize: 5,
				selectionMap: {},
			}),
		).toBeTruthy();

		expect(
			hasValidPax({
				groupSize: 0,
				selectionMap: {},
			}),
		).toBeFalsy();
	});

	it('utility > hasValidTime', () => {
		expect(
			hasValidTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'09:30:00',
			),
		).toBeTruthy();
		// invalid date
		expect(
			hasValidTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2021-09-25',
				'09:30:00',
			),
		).toBeFalsy();
		// invalid time
		expect(
			hasValidTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				'21:30:00',
			),
		).toBeFalsy();
		expect(
			hasValidTime(
				singleSlotPricingStore.pricingStore.byProductId['9379'],
				FLEXIBLE_START_TIME,
				'09:30:00',
			),
		).toBeFalsy();
		// flexi
		expect(
			hasValidTime(
				flexiTimePricingStore.pricingStore.byProductId['9379'],
				'2023-09-25',
				FLEXIBLE_START_TIME,
			),
		).toBeTruthy();
	});
});
