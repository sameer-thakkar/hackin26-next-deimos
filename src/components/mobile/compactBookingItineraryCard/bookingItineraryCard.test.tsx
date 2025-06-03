import { screen } from '@testing-library/react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelect } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import { BookingItineraryCard } from './index';

describe('bookingItineraryCard', () => {
	it('should render the itinerary card', async () => {
		const initialState = cloneDeep(initialStateForSelect);
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';

		const { container } = renderWithEnv(
			<BookingItineraryCard
				isCombo={false}
				id='9379'
				renderPaymentButton={jest.fn().mockImplementation(() => (
					<div>Payment Methods</div>
				))}
				isKeyBoardOpen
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
		expect(screen.getByText('1 Adult ($640.33 each)')).toBeInTheDocument();
		expect(screen.getAllByText('Total payable')).toHaveLength(2);
		expect(screen.getAllByText('$640')).toHaveLength(4);
		expect(screen.getByText('Order details')).toBeInTheDocument();

		const promoInputNull = container.querySelector('#promo-code-input');
		expect(promoInputNull).toBeNull();

		expect(screen.getByText('Payment Methods')).toBeInTheDocument();
		expect(screen.getByText('Fri, Sep 22, 2023')).toBeInTheDocument();
		expect(screen.getByText('Sep')).toBeInTheDocument();
		expect(screen.getByText('22')).toBeInTheDocument();
		expect(screen.getByText('Fri')).toBeInTheDocument();
		expect(screen.getAllByText('7:00pm')).toHaveLength(2);
	});

	it('should render the itinerary card for combos', () => {
		comboBookingStore.pricingStore.byProductId[18020].tourIds = [17458];
		renderWithEnv(
			<BookingItineraryCard
				isCombo={true}
				id='18020'
				renderPaymentButton={jest.fn().mockImplementation(() => (
					<div>Payment Methods</div>
				))}
				isKeyBoardOpen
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
			screen.getAllByText(
				'Combo (Save 10%): Alcázar of Seville + Seville Cathedral and Giralda Skip-the-Line Tickets',
			),
		).toHaveLength(2);
		expect(screen.getAllByText(/Yay, you saved MYR 7.3!/)).toHaveLength(2);
		expect(screen.getByText('Mon, 16 October, 2023')).toBeInTheDocument();
		expect(screen.getByText('Oct')).toBeInTheDocument();
		expect(screen.getByText('16')).toBeInTheDocument();
		expect(screen.getByText('Mon')).toBeInTheDocument();
		expect(screen.getByText('11:30am')).toBeInTheDocument();

		expect(screen.getByText('Booking fee')).toBeInTheDocument();
		expect(screen.getByText('MYR 17.6')).toBeInTheDocument();
		expect(screen.getByText('Headout discount')).toBeInTheDocument();
		expect(screen.getByText('- MYR 7.3')).toBeInTheDocument();
		expect(
			screen.getByText(
				'You are paying in Euro (EUR) and the total is €16.55. The total you pay could differ slightly depending on your bank’s exchange rates.',
			),
		).toBeInTheDocument();
	});
});
