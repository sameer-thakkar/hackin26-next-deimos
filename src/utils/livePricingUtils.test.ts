import MockDate from 'mockdate';

import { LIVE_PRICING, PAGE_TYPE } from 'Constants/constants';

import { checkIsLivePricingEnabled } from './livePricingUtils';

describe('test > livePricingUtils', () => {
	it('utility > checkIsLivePricingEnabled', () => {
		MockDate.set('2024-03-14');
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.BOOKING,
				LIVE_PRICING.CHECKOUT_ONLY,
			),
		).toEqual(false);
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.BOOKING,
				LIVE_PRICING.SUPPORTED,
			),
		).toEqual(true);
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.CHECKOUT,
				LIVE_PRICING.CHECKOUT_ONLY,
			),
		).toEqual(true);
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.CHECKOUT,
				LIVE_PRICING.SUPPORTED,
			),
		).toEqual(true);
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.EXPERIENCE,
				LIVE_PRICING.SUPPORTED,
			),
		).toEqual(false);
		expect(
			checkIsLivePricingEnabled(
				PAGE_TYPE.EXPERIENCE,
				LIVE_PRICING.SUPPORTED,
			),
		).toEqual(false);
		MockDate.reset();
	});
});
