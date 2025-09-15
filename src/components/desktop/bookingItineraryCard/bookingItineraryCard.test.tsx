import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { airportTransferState } from 'Constants/mocks/airportTransferState';
import { initialStateForSelect } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';
import { seatmapBookingInitialState } from 'Constants/mocks/seatmapBooking';

import { BookingItineraryCard } from './bookingItineraryCard';

describe('bookingItineraryCard', () => {
	it('should render the itinerary card', async () => {
		const initialState = cloneDeep(initialStateForSelect);
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';
		initialState.breakupStore.breakupResponse.priceBreakup.variantBookingPriceBreakupList[0].bookingPriceBreakupList[0].pricePayableBreakup[2] =
			{
				type: 'EXTRA_CHARGES',
				value: 17.6,
				breakupDetails: [
					{
						name: 'Fee',
						value: 17.6,
					},
				],
				name: 'Fee',
			};

		const onBookNowClick = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				id='9379'
				onBookNowClick={onBookNowClick}
				bookingStatus=''
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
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
			screen.getByText('Guided Tour of Vatican Museums & Sistine Chapel'),
		).toBeInTheDocument();

		expect(screen.getByText('Sep')).toBeInTheDocument();
		expect(screen.getByText('22')).toBeInTheDocument();
		expect(screen.getByText('Fri')).toBeInTheDocument();
		expect(screen.getByText('7:00pm')).toBeInTheDocument();

		expect(screen.getByText('English Guided Tour')).toBeInTheDocument();
		expect(screen.getByText('1 Adult')).toBeInTheDocument();

		expect(
			screen.queryByText(
				'The fees includes payment processing charges and supply related costs. It helps us offer 24/7 concierge support and run a safe, global marketplace.',
			),
		).toBeNull();

		/**
		 * @TODO: We need to find a way to mock the payPal SDK to test the PayPal payment method
		 */
		// const paypalBookButton = screen.getByLabelText('paypal');
		// await userEvent.click(paypalBookButton);
		// expect(onBookNowClick).toBeCalledTimes(1);

		await userEvent.hover(screen.getByText('Booking fee'));
		expect(
			screen.getByText(
				'This small fee supports online payment processing charges, 24x7 concierge service, and helps us run a trusted global marketplace.',
			),
		).toBeInTheDocument();
	});

	it('should render the itinerary card for combos', async () => {
		const onBookNowClick = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				id='18020'
				onBookNowClick={onBookNowClick}
				bookingStatus=''
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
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
		expect(
			screen.getByText('Skip-the-Line Tickets to Alcázar of Seville'),
		).toBeInTheDocument();

		expect(screen.getByText('Oct')).toBeInTheDocument();
		expect(screen.getByText('16')).toBeInTheDocument();
		expect(screen.getByText('Mon')).toBeInTheDocument();
		expect(screen.getByText('11:30am')).toBeInTheDocument();
		expect(
			screen.getByText('Skip-the-Line Tickets to Seville Cathedr...'),
		).toBeInTheDocument();
		expect(screen.getByText('Booking fee')).toBeInTheDocument();
		expect(screen.getByText('MYR 17.6')).toBeInTheDocument();
		expect(screen.getByText('Headout discount')).toBeInTheDocument();
		expect(screen.getByText('- MYR 7.3')).toBeInTheDocument();
		expect(screen.getByText("You'll pay €16.55")).toBeInTheDocument();
		expect(
			screen.queryByText('Skip-the-Line Tickets to Sev...'),
		).toBeNull();

		/**
		 * @TODO: We need to find a way to mock the payPal SDK to test the PayPal payment method
		 */

		// const paypalBookButton = screen.getByLabelText('paypal');
		// await userEvent.click(paypalBookButton);
		// expect(onBookNowClick).toBeCalledTimes(1);

		await userEvent.hover(screen.getByText('Booking fee'));
		expect(
			screen.getByRole('heading', { name: 'Booking fee' }),
		).toBeInTheDocument();
		expect(
			screen.queryByText('Skip-the-Line Tickets to Seville Cathedr...'),
		).toBeInTheDocument();

		expect(
			screen.getByText(
				'This small fee supports online payment processing charges, 24x7 concierge service, and helps us run a trusted global marketplace.',
			),
		).toBeInTheDocument();
	});

	it('should render the seatmap card', () => {
		const onBookNowClick = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				id='3023'
				onBookNowClick={onBookNowClick}
				bookingStatus=''
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
			/>,
			{
				initialState: seatmapBookingInitialState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '3023',
						slug: ['checkout'],
					},
				},
			},
		);

		expect(screen.getByText('The Lion King')).toBeInTheDocument();
		expect(screen.getByText('Stalls:')).toBeInTheDocument();
		expect(screen.getByText('C27')).toBeInTheDocument();
		expect(screen.getByText('1 Stalls')).toBeInTheDocument();
	});

	it('should render airport transfer card', () => {
		const onBookNowClick = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				id='25033'
				onBookNowClick={onBookNowClick}
				bookingStatus=''
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
			/>,
			{
				initialState: airportTransferState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '25033',
						slug: ['checkout'],
					},
				},
			},
		);

		expect(
			screen.getByText('Private Transfers from/to Haneda Airport'),
		).toBeInTheDocument();
		expect(screen.getByText('2 Guests')).toBeInTheDocument();
		expect(screen.getByText('Headout credits')).toBeInTheDocument();
		expect(screen.getByText('- ₩10,648')).toBeInTheDocument();
		expect(screen.getByText("You'll pay ¥11,899")).toBeInTheDocument();
	});
});
