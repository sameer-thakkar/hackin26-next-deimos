/* eslint-disable react/display-name */
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import {
	initialStateForSelect,
	supportedPaymentMethods,
} from 'Constants/mocks/booking';

import CheckoutWrapper from './checkoutWrapper';

jest.mock('react-lottie', () => () => <div>Lottie Animation</div>);
jest.mock('Containers/desktop/customFieldsOld', () => () => (
	<div>Mocked User Fields Components</div>
));

jest.mock('Containers/desktop/CustomFields', () => () => (
	<div>Mocked User Fields Components</div>
));
jest.mock(
	'Components/desktop/bookingItineraryCard/bookingItineraryCard',
	() => {
		const BookingItineraryCard = () => <div>Itinerary Card Mocked</div>;
		return { BookingItineraryCard };
	},
);

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

const renderCheckoutPage = (initialState: any) =>
	renderWithEnv(<CheckoutWrapper />, {
		initialState: initialState,
		initialRoute: {
			pathname: '/book/[id]/[...slug]',
			query: {
				id: '9379',
				slug: ['checkout'],
			},
		},
	});

describe('Desktop >> Checkout Screen', () => {
	it('should render the component successfully', async () => {
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';

		renderWithEnv(<CheckoutWrapper shouldRunPaxExperiment={false} />, {
			initialState: initialState,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['checkout'],
				},
			},
		});

		expect(
			screen.getByText('Mocked User Fields Components'),
		).toBeInTheDocument();
		expect(screen.getByText('Itinerary Card Mocked')).toBeInTheDocument();

		// header
		expect(
			screen.getByText(/1\. guided tour of vatican muse\.\.\./i),
		).toBeInTheDocument();
		expect(screen.getByText(/2. Tickets/)).toBeInTheDocument();
		expect(screen.getAllByText(/Confirm & pay/)).not.toBeNull();
		expect(screen.getByText(/Help/)).toBeInTheDocument();
		expect(screen.getAllByAltText('Manas Kumar')).not.toBeNull();
		expect(screen.getByText('Bookings')).toBeInTheDocument();
		expect(screen.getByText('Sign out')).toBeInTheDocument();

		//PAX selection
		expect(screen.getByText('Guests')).toBeInTheDocument();
		expect(screen.getByText('Likely to sell out')).toBeInTheDocument();

		expect(screen.getByText('Adult')).toBeInTheDocument();
		expect(screen.getByText('18 yrs and above')).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();

		const decrementButtonList = screen.getAllByLabelText('Decrease value');
		const increaseButtonList = screen.getAllByLabelText('Increase value');

		expect(decrementButtonList).toHaveLength(3);
		expect(increaseButtonList).toHaveLength(3);

		const adultIncrement = increaseButtonList[0];
		const adultDecrement = decrementButtonList[0];

		const childIncrement = increaseButtonList[1];
		const childDecrement = decrementButtonList[1];

		const infantIncrement = increaseButtonList[2];
		const infantDecrement = decrementButtonList[2];

		expect(adultDecrement).toBeDisabled();
		expect(childDecrement).toBeDisabled();
		expect(infantDecrement).toBeDisabled();

		expect(adultIncrement).toBeEnabled();
		expect(childIncrement).toBeEnabled();
		expect(infantIncrement).toBeEnabled();
		expect(screen.getByText('$640.33')).toBeInTheDocument(); // 1 selected Adult

		await act(async () => {
			await userEvent.click(adultIncrement);
			await userEvent.click(childIncrement);
			await userEvent.click(childIncrement);
		});

		expect(screen.getAllByText('2')).toBeTruthy();
		expect(screen.getByText('$1,280.66')).toBeInTheDocument(); // 2 selected Adult
		expect(screen.getByText('$1,043.50')).toBeInTheDocument(); // 2 selected Child

		await act(async () => {
			await userEvent.click(adultDecrement);
			await userEvent.click(childDecrement);
		});

		expect(screen.getByText('$640.33')).toBeInTheDocument(); // 1 selected Adult
		expect(screen.getByText('$521.75')).toBeInTheDocument(); // 1 selected Child
		expect(screen.queryByText('$1,280.66')).not.toBeInTheDocument();
		expect(screen.queryByText('$1,043.50')).not.toBeInTheDocument();
	});

	it('should successfully try to create a booking', async () => {
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';
		initialState.bookings[9379].userFields[0][0].value = 'Manas Kumar';
		initialState.bookings[9379].userFields[0][1] = {
			id: 53984,
			required: true,
			tourId: 17000,
			maxLength: 40,
			maxValue: null,
			minLength: null,
			minValue: null,
			value: '+919620279612',
			level: 'PRIMARY_CUSTOMER',
			name: 'PHONE',
			displayName: 'Phone',
			dataType: 'STRING',
			edited: false,
			unFormattedValue: '+91 96202 79612',
			countryDialCode: '+91',
		};
		initialState.bookings[9379].userFields[0][2].value =
			'manas.kumar@headout.com';

		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v5/booking`,
			method: 'post',
			status: 200,
			response: {},
		});

		const { container, store } = renderCheckoutPage(initialState);

		expect(
			screen.getByLabelText(/selected - GOOGLEPAY_CHECKOUT/),
		).toBeInTheDocument();
		expect(screen.queryByLabelText('Confirm & pay')).toBeNull();
		await userEvent.click(screen.getByLabelText('unselected - CARD'));

		await userEvent.click(screen.getByLabelText('Confirm & pay'));

		expect(
			screen.getByText('Enter a valid card number'),
		).toBeInTheDocument();
		expect(
			screen.getByText('Enter a valid expiry date (MM/YY)'),
		).toBeInTheDocument();
		expect(screen.getByText('Enter 3-digit CVV')).toBeInTheDocument();
		expect(
			screen.getByText(
				'Enter the name exactly as it appears on the card',
			),
		).toBeInTheDocument();

		const cardNameField = container.querySelector(
			'#credit-card-name',
		) as Element;

		await userEvent.type(cardNameField, 'Manas Kumar');

		// Cannot test the rest of card fields as those are external iframes
		expect(
			screen.queryByText(
				'Enter the name exactly as it appears on the card',
			),
		).toBeNull();

		await userEvent.click(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		);
		expect(
			(store.getState().bookings as any)[9379].bookingResponse.status,
		).toEqual('');

		/**
		 * @TODO: We need to find a way to mock the payPal SDK to test the PayPal payment method
		 */

		// await userEvent.click(screen.getByText('PayPal'));

		// expect(
		// 	(store.getState().bookings as any)[9379].bookingResponse.status,
		// ).toEqual(BOOKING_STATUS.PENDING);
		// expect(
		// 	screen.getByText('We are processing your transaction!'),
		// ).toBeInTheDocument();
		// expect(
		// 	screen.getByText('Please do not close or refresh this page.'),
		// ).toBeInTheDocument();
	});
});

describe('Desktop >> Checkout Screen >> Affirm Payment Method', () => {
	beforeEach(() => {
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v5/booking`,
			method: 'post',
			status: 200,
			response: {},
		});
	});

	it('should disable the Affirm option when checkoutAmount is less than $150', async () => {
		initialState.breakupStore.breakupResponse.billablePrice.value = 149.99;
		const { container } = renderCheckoutPage(initialState);

		expect(
			within(container).getByLabelText('disabled - AFFIRM'),
		).toBeInTheDocument();
		expect(
			within(container).getByText(
				'Available only for bookings above $150',
			),
		).toBeInTheDocument();
	});

	it('should render the Affirm Promotional Message option when checkoutAmount is more than $150', async () => {
		initialState.breakupStore.breakupResponse.billablePrice.value = 159.99;
		const { container } = renderCheckoutPage(initialState);

		expect(
			within(container).getByLabelText('unselected - AFFIRM'),
		).toBeInTheDocument();

		expect(
			container.querySelectorAll(
				'div[data-qa-marker="affirm-promotional-message"]',
			).length,
		).toEqual(1);
	});
});
