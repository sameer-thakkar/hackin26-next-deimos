import { screen } from '@testing-library/react';
import * as store from 'store';
import { renderWithUtil } from 'Tests/helper';

import { comboBookingAndPricing } from 'Constants/mocks/comboSelect';

import { ComboUrgencyBanner } from './comboUrgencyBanner';

jest.mock('store');

describe('Select >> ComboUrgencyBanner', () => {
	(store as any).get.mockReturnValue(null);

	it('should render the component successfully with availability > 20', () => {
		renderWithUtil(<ComboUrgencyBanner tourId='48335' />, {
			initialState: comboBookingAndPricing,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.48335': '2023-09-20',
					'pax.adult.48335': '1',
					variantId: '46139',
					id: '23417',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('Likely to sell out')).toBeInTheDocument();
	});

	it('should render the component successfully with availability > 1', () => {
		renderWithUtil(<ComboUrgencyBanner tourId='29059' />, {
			initialState: comboBookingAndPricing,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.29059': '2023-09-23',
					'time.29059': '10:00:00',
					variantId: '46139',
					id: '23417',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('Only 10 tickets left')).toBeInTheDocument();
	});
});
