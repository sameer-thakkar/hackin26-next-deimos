import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelect } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import { BookingItineraryCard } from './bookingItineraryCard';

describe('bookingItineraryCard', () => {
	it('should render the itinerary card', async () => {
		const initialState = cloneDeep(initialStateForSelect);
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';
		const onPromoCodeApply = jest.fn();
		const onPromoCodeInputChange = jest.fn();

		const { container } = renderWithEnv(
			<BookingItineraryCard
				isCombo={false}
				id='9379'
				containerRef={null as any}
				onPromoCodeApply={onPromoCodeApply}
				onPromoCodeInputChange={onPromoCodeInputChange}
			/>,
			{
				initialState: initialState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '9379',
						slug: ['checkout'],
					},
				},
			},
		);

		expect(
			screen.getAllByText(
				'Guided Tour of Vatican Museums & Sistine Chapel',
			),
		).toHaveLength(2);
		expect(screen.getAllByText('English Guided Tour')).toHaveLength(2);
		expect(screen.getByText('1 Adult')).toBeInTheDocument();
		expect(screen.getByText('Total payable')).toBeInTheDocument();
		expect(screen.getAllByText('€73')).toHaveLength(2);

		const promoCode = screen.getByText('Have a Promo Code?');
		const promoInputNull = container.querySelector('#promo-code-input');
		expect(promoInputNull).toBeNull();

		await userEvent.click(promoCode);

		const promoInput = container.querySelector(
			'#promo-code-input',
		) as HTMLElement;
		expect(promoInput).toBeInTheDocument();
		await userEvent.type(promoInput, 'DUMMY_NON_AUTO');

		await userEvent.click(screen.getByText('apply'));

		expect(
			onPromoCodeInputChange.mock.calls[
				onPromoCodeInputChange.mock.calls.length - 1
			][0],
		).toEqual('DUMMY_NON_AUTO');
		expect(onPromoCodeApply).toHaveBeenCalledTimes(1);
	});

	it('should render the itinerary card for combos', () => {
		const onPromoCodeApply = jest.fn();
		const onPromoCodeInputChange = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				isCombo={true}
				id='18020'
				containerRef={null as any}
				onPromoCodeApply={onPromoCodeApply}
				onPromoCodeInputChange={onPromoCodeInputChange}
			/>,
			{
				initialState: comboBookingStore,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '18020',
						slug: ['checkout'],
					},
				},
			},
		);

		expect(
			screen.getByText(
				'Combo (Save 10%): Alcázar of Seville + Seville Cathedral and Giralda Skip-the-Line Tickets',
			),
		).toBeInTheDocument();
		expect(screen.getByText(/MYR 7.3 saved/)).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();
		expect(
			screen.getByText('Mon, 16 October, 2023 at 11:30 AM'),
		).toBeInTheDocument();
		expect(screen.getByText('Select a date')).toBeInTheDocument();
		expect(screen.getByText('Fees')).toBeInTheDocument();
		expect(screen.getByText('MYR 17.6')).toBeInTheDocument();
		expect(screen.getByText('Headout discount')).toBeInTheDocument();
		expect(screen.getByText('- MYR 7.3')).toBeInTheDocument();
		expect(
			screen.getByText('Your card will be charged in EUR'),
		).toBeInTheDocument();
	});
});
