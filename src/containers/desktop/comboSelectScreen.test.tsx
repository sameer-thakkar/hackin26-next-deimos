import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'lodash.clonedeep'
import cloneDeep from 'lodash.clonedeep';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import { supportedPaymentMethods } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import ComboSelectPage from './comboSelectScreen';

const initialState = cloneDeep({
	...comboBookingStore,
	paymentGatewayStore: { supportedPaymentMethods },
});

describe('select screen >> Combos', () => {
	jest.setTimeout(20000);
	it('should render the component successfully with live inventory modal', async () => {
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
					'date.17458': '2023-10-16',
					id: '18020',
					slug: ['select'],
				},
			},
			initialState: initialState,
		});

		expect(
			screen.getAllByText('Skip-the-Line Tickets to Alcázar of Seville'),
		).toHaveLength(2);
		expect(screen.getAllByText('Fast track Access')).toHaveLength(2);
		expect(screen.getByText('Pick a time')).toBeInTheDocument();
		expect(
			screen.getByText('Select number of tickets'),
		).toBeInTheDocument();
		expect(screen.getByText(/Total payable: MYR 83.1/)).toBeInTheDocument();
		const scrollToSecondTourViaCTA = screen.getAllByText('Next');
		await userEvent.click(scrollToSecondTourViaCTA.pop() as Element);

		// Combo select >> Itinerary Card
		expect(
			screen.getByText(
				'Combo (Save 10%): Alcázar of Seville + Seville Cathedral and Giralda Skip-the-Line Tickets',
			),
		).toBeInTheDocument();

		expect(screen.getByText('Oct')).toBeInTheDocument();
		expect(screen.getByText('16')).toBeInTheDocument();
		expect(screen.getAllByText('Mon')).toHaveLength(3);
		expect(screen.getAllByText('11:30am')).toHaveLength(2);

		const dateSelect = screen.getAllByText('Oct 16').pop();

		await userEvent.click(dateSelect as Element);
		const proceedToPayment = screen.getAllByText('Next');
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
