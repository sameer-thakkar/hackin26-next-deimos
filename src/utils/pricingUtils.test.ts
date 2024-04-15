import { strings } from 'Constants/strings';

import {
	getRemainingAvailabilityForPersonType,
	getRemainingForPersonTypeText,
	getSharedRemainingAvailability,
	getSharedRemainingAvailabilityText,
} from './pricingUtils';

describe('test > pricingUtils', () => {
	it('utility > getSharedRemainingAvailability', () => {
		const remaining = getSharedRemainingAvailability([
			{
				remaining: 13,
				availability: 'LIMITED',
				paxTypes: ['ADULT', 'CHILD'],
			},
		]);
		expect(remaining).toEqual(13);
	});
	it('utility > getSharedRemainingAvailabilityText', () => {
		const paxAvailability: PaxAvailability[] = [
			{
				remaining: 25,
				availability: 'LIMITED',
				paxTypes: ['ADULT', 'CHILD'],
			},
		];
		let remainingText = getSharedRemainingAvailabilityText(paxAvailability);
		expect(remainingText).toEqual(strings.CVRB.SELL_OUT_SOON);

		paxAvailability[0].remaining = 1;
		remainingText = getSharedRemainingAvailabilityText(paxAvailability);
		expect(remainingText).toEqual(strings.VPVI_TICKET_LEFT);

		paxAvailability[0].remaining = 12;
		remainingText = getSharedRemainingAvailabilityText(paxAvailability);
		expect(remainingText).toEqual(
			strings.formatString(strings.VPVI_TICKETS_LEFT, 12),
		);

		paxAvailability[0].availability = 'UNLIMITED';
		remainingText = getSharedRemainingAvailabilityText(paxAvailability);
		expect(remainingText).toEqual(null);
	});
	it('utility > getRemainingAvailabilityForPersonType', () => {
		let remaining = getRemainingAvailabilityForPersonType({
			paxAvailability: [
				{
					remaining: 15,
					availability: 'LIMITED',
					paxTypes: ['ADULT'],
				},
				{
					remaining: 15,
					availability: 'LIMITED',
					paxTypes: ['CHILD'],
				},
			],
			personType: 'ADULT',
		});
		expect(remaining).toEqual(15);
		remaining = getRemainingAvailabilityForPersonType({
			paxAvailability: [
				{
					remaining: 15,
					availability: 'UNLIMITED',
					paxTypes: ['ADULT'],
				},
				{
					remaining: 15,
					availability: 'LIMITED',
					paxTypes: ['CHILD'],
				},
			],
			personType: 'ADULT',
		});
		expect(remaining).toEqual(Number.MAX_SAFE_INTEGER);
	});
	it('utility > getRemainingForPersonTypeText', () => {
		const paxAvailability: PaxAvailability[] = [
			{
				remaining: 25,
				availability: 'LIMITED',
				paxTypes: ['ADULT'],
			},
			{
				remaining: 15,
				availability: 'LIMITED',
				paxTypes: ['CHILD'],
			},
		];
		let remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: 'ADULT',
		});
		expect(remainingText).toEqual(strings.CVRB.SELL_OUT_SOON);

		paxAvailability[0].remaining = 1;
		remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: 'ADULT',
		});
		expect(remainingText).toEqual(strings.VPVI_TICKET_LEFT);

		paxAvailability[0].remaining = 12;
		remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: 'ADULT',
		});
		expect(remainingText).toEqual(
			strings.formatString(strings.VPVI_TICKETS_LEFT, 12),
		);
	});
});
