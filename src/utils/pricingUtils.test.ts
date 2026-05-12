import { createIntlAdapter } from 'I18n/createIntlAdapter';
import type { TIntlMessages } from 'I18n/types';
import type { TIntlAdapter } from 'I18n/types';

import enMessages from '../i18n/messages/en.json';

import {
	getRemainingAvailabilityForPersonType,
	getRemainingForPersonTypeText,
	getSharedRemainingAvailability,
	getSharedRemainingAvailabilityText,
} from './pricingUtils';

const enIntl = createIntlAdapter(
	enMessages as unknown as TIntlMessages,
) as TIntlAdapter<string, string>;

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
		let remainingText = getSharedRemainingAvailabilityText(
			paxAvailability,
			enIntl,
		);
		expect(remainingText).toEqual(
			enIntl.getMessage<string>('CVRB.SELL_OUT_SOON'),
		);

		paxAvailability[0].remaining = 1;
		remainingText = getSharedRemainingAvailabilityText(
			paxAvailability,
			enIntl,
		);
		expect(remainingText).toEqual(enIntl.t('VPVI_TICKET_LEFT'));

		paxAvailability[0].remaining = 12;
		remainingText = getSharedRemainingAvailabilityText(
			paxAvailability,
			enIntl,
		);
		expect(remainingText).toEqual(
			enIntl.formatMessage('VPVI_TICKETS_LEFT', 12),
		);

		paxAvailability[0].availability = 'UNLIMITED';
		remainingText = getSharedRemainingAvailabilityText(
			paxAvailability,
			enIntl,
		);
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
			intl: enIntl,
		});
		expect(remainingText).toEqual(
			enIntl.getMessage<string>('CVRB.SELL_OUT_SOON'),
		);

		paxAvailability[0].remaining = 1;
		remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: 'ADULT',
			intl: enIntl,
		});
		expect(remainingText).toEqual(enIntl.t('VPVI_TICKET_LEFT'));

		paxAvailability[0].remaining = 12;
		remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: 'ADULT',
			intl: enIntl,
		});
		expect(remainingText).toEqual(
			enIntl.formatMessage('VPVI_TICKETS_LEFT', 12),
		);
	});
});
