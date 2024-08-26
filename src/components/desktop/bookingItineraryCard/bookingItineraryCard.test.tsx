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
						name: 'Fees',
						value: 17.6,
					},
				],
				name: 'Fees',
			};

		const onBookNowClick = jest.fn();

		renderWithEnv(
			<BookingItineraryCard
				id='9379'
				onBookNowClick={onBookNowClick}
				bookingStatus=''
				bookButtonLockStatus={false}
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
				showPriceChangeStrip={false}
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
		expect(
			screen.getByText('Fri, Sep 22, 2023 at 7:00 PM'),
		).toBeInTheDocument();
		expect(screen.getByText('English Guided Tour')).toBeInTheDocument();
		expect(screen.getByText('1 Adult')).toBeInTheDocument();
		const paypalBookButton = screen.getByLabelText('paypal');
		expect(
			screen.queryByText(
				'The fees includes payment processing charges and supply related costs. It helps us offer 24/7 concierge support and run a safe, global marketplace.',
			),
		).toBeNull();

		await userEvent.click(paypalBookButton);

		expect(onBookNowClick).toBeCalledTimes(1);

		await userEvent.hover(screen.getByText('Fee'));
		expect(
			screen.getByText(
				'The fees includes payment processing charges and supply related costs. It helps us offer 24/7 concierge support and run a safe, global marketplace.',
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
				bookButtonLockStatus={false}
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
				showPriceChangeStrip={false}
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
		expect(screen.getByText(/MYR 7.3 Saved/)).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();
		expect(
			screen.getByText('Skip-the-Line Tickets to Alcázar of Sevi...'),
		).toBeInTheDocument();
		expect(
			screen.getByText('Mon, 16 October, 2023 at 11:30 AM'),
		).toBeInTheDocument();
		expect(
			screen.getByText('Skip-the-Line Tickets to Seville Cathedr...'),
		).toBeInTheDocument();
		expect(screen.getByText('Select a date')).toBeInTheDocument();
		expect(screen.getByText('Fees')).toBeInTheDocument();
		expect(screen.getByText('MYR 17.6')).toBeInTheDocument();
		expect(screen.getByText('Headout discount')).toBeInTheDocument();
		expect(screen.getByText('- MYR 7.3')).toBeInTheDocument();
		expect(
			screen.getByText('Your card will be charged in EUR'),
		).toBeInTheDocument();
		expect(
			screen.queryByText('Fees for Skip-the-Line Tickets...'),
		).toBeNull();
		const paypalBookButton = screen.getByLabelText('paypal');

		await userEvent.click(paypalBookButton);

		expect(onBookNowClick).toBeCalledTimes(1);

		await userEvent.hover(screen.getByText('Fees'));
		expect(
			screen.getByText('Fees for Skip-the-Line Tickets...'),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'The fees includes payment processing charges and supply related costs.',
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
				bookButtonLockStatus={false}
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
				showPriceChangeStrip={false}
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
				bookButtonLockStatus={false}
				bookButtonText={''}
				paymentMethod='PAYPAL_CHECKOUT'
				minNumberofPax={1}
				showPriceChangeStrip={false}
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
		expect(
			screen.getByText('2 Adults, 2 luggage pieces'),
		).toBeInTheDocument();
		expect(screen.getByText('Wallet Amount Used')).toBeInTheDocument();
		expect(screen.getByText('- ₩10,648')).toBeInTheDocument();
		expect(
			screen.getByText('Your card will be charged in JPY'),
		).toBeInTheDocument();
	});
});
