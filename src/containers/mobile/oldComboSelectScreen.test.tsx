import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import ComboSelectPage from './oldComboSelectScreen';

describe('mWeb >> Combo Select screen', () => {
	it('should render the component successfully with live inventory popup', async () => {
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/live-inventory`,
			method: 'post',
			status: 200,
			response: {
				success: false,
			},
		});

		renderWithEnv(<ComboSelectPage />, {
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '18020',
					showInventoryPopup: 'true',
					slug: ['select'],
				},
			},
			initialState: comboBookingStore,
		});

		// Live inventory
		expect(
			screen.getByText('This slot is not available anymore.'),
		).toBeInTheDocument();

		const liveInventoryCTA = screen.getByText('Book another slot');
		await userEvent.click(liveInventoryCTA);

		expect(
			screen.queryByText('This slot is not available anymore.'),
		).not.toBeInTheDocument();

		// Tour 1 -> Time
		expect(screen.getByText('1'));
		expect(
			screen.getAllByText('Skip-the-Line Tickets to Alcázar of Seville'),
		).toHaveLength(1);
		expect(screen.getAllByText('Fast track Access')).toHaveLength(1);
		expect(screen.getByText('Pick a time')).toBeInTheDocument();

		await userEvent.click(screen.getByText('Next'));

		// Tour 1 -> PAX
		expect(
			screen.getByText('Select number of tickets'),
		).toBeInTheDocument();

		await userEvent.click(screen.getByText('Next'));

		expect(screen.getByText('2'));
		expect(
			screen.getByText(
				'Skip-the-Line Tickets to Seville Cathedral and Giralda',
			),
		);
		expect(screen.getByText('Fast Track Tickets')).toBeInTheDocument();

		// Tour 2 -> Time
		await userEvent.click(screen.getByText('Oct 15'));
		await userEvent.click(screen.getByText('Next'));

		// Tour 2 -> PAX
		expect(
			screen.getByText('Select number of tickets'),
		).toBeInTheDocument();

		userEvent.click(screen.getByText('Next')); // isLastStep
	});
});
