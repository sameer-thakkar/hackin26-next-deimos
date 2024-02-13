import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAPICall, renderWithUtil } from 'Tests/helper';

import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import ComboSelectPage from './comboSelectScreen';

jest.mock('@adyen/adyen-web', () => {});

describe('select screen >> Combos', () => {
	it('should render the component successfully with live inventory modal', async () => {
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/live-inventory`,
			method: 'post',
			status: 200,
			response: {
				success: false,
			},
		});

		renderWithUtil(<ComboSelectPage startingStep={1} />, {
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.17458': '2023-10-16',
					id: '18020',
					slug: ['select'],
				},
			},
			initialState: comboBookingStore,
		});

		expect(
			screen.getByText(
				'Skip-the-Line Tickets to Alcázar of Seville: Fast track Access',
			),
		).toBeInTheDocument();
		expect(
			screen.getByText('Select your preferred time'),
		).toBeInTheDocument();
		expect(
			screen.getByText('Select number of tickets'),
		).toBeInTheDocument();
		expect(screen.getByText(/Total Payable: MYR 83.1/)).toBeInTheDocument();
		const scrollToSecondTourViaCTA =
			screen.getAllByText('Proceed To Payment');
		await userEvent.click(scrollToSecondTourViaCTA.pop() as Element);

		// Combo select >> Itinerary Card
		expect(
			screen.getByText(
				'Combo (Save 10%): Alcázar of Seville + Seville Cathedral and Giralda Skip-the-Line Tickets',
			),
		).toBeInTheDocument();
		expect(
			screen.getByText('Mon, 16 October, 2023 at 11:30 AM'),
		).toBeInTheDocument();
		expect(screen.getByText('Select a date')).toBeInTheDocument();

		const dateSelect = screen.getAllByText('Oct 16').pop();

		await userEvent.click(dateSelect as Element);
		const proceedToPayment = screen.getAllByText('Proceed To Payment');
		expect(proceedToPayment).not.toBeNull();
		expect(screen.queryByText('Select a date')).not.toBeInTheDocument();

		await act(async () => {
			await userEvent.click(proceedToPayment.pop() as Element);

			// Live Inventory Modal
			expect(
				screen.getByText('This slot is not available anymore.'),
			).toBeInTheDocument();

			const liveInventoryCTA = screen.getByText('Book another slot');
			await userEvent.click(liveInventoryCTA);

			expect(
				screen.queryByText('This slot is not available anymore.'),
			).not.toBeInTheDocument();

			const resetSelectionComponent =
				screen.getAllByText('Select a date');

			expect(resetSelectionComponent).toHaveLength(2);
		});
	});
});
