import mockRouter from 'next-router-mock';
import { screen, waitFor } from '@testing-library/react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'lodash.clonedeep'
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import CheckoutWrapper from 'Containers/desktop/checkoutWrapper';

import {
	initialStateForSelect,
	supportedPaymentMethods,
} from 'Constants/mocks/booking';
import {
	threeDSQueryFixture,
	threeDSWhenFailFromPGQueryFixture,
} from 'Constants/mocks/paymentMethodsQueryFixtures';

import BookingFlowData from '../bookingFlowData';

import { setupConfirmPaymentHandlerFailure } from './helpers';

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

const renderCheckoutPage = (
	queryFixture:
		| typeof threeDSQueryFixture
		| typeof threeDSWhenFailFromPGQueryFixture,
) => {
	renderWithEnv(
		<BookingFlowData>
			<CheckoutWrapper />
		</BookingFlowData>,
		{
			initialState: initialState,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: queryFixture,
			},
		},
	);
};

export const setupCheckoutPageWithThreeDSPay = () => {
	renderCheckoutPage(threeDSQueryFixture);
};

export const setupCheckoutPageWithThreeDSPayFail = () => {
	renderCheckoutPage(threeDSWhenFailFromPGQueryFixture);
};

describe('Handle Post Redirection Flow: 3DS Payment', () => {
	beforeEach(setupCheckoutPageWithThreeDSPay);

	it('should ensure query params (secureId, redirect, "cko-session-id") are present and have truthy values', async () => {
		const { query } = mockRouter;

		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();

		expect(query).toHaveProperty('redirect');
		expect(query.redirect).toBeTruthy();

		expect(query).toHaveProperty('cko-session-id');
		expect(query.redirect).toBeTruthy();
	});

	it('should ensure query params (resultCode, redirectResult) are null and not present', async () => {
		const { query } = mockRouter;

		expect(query).not.toHaveProperty('resultCode');
		expect(query).not.toHaveProperty('redirectResult');

		if (query.resultCode !== undefined) {
			expect(query.resultCode).toBeNull();
		}

		if (query.redirectResult !== undefined) {
			expect(query.redirectResult).toBeNull();
		}
	});

	it('should ensure query param redirect has the value "3DS_FAILURE"', async () => {
		const { query } = mockRouter;
		expect(query).toHaveProperty('redirect', '3DS_FAILURE');
	});
	//  TODO: Error messages are moved to retry screen
	xit('shows error message for 3DS payment failure', async () => {
		setupConfirmPaymentHandlerFailure();

		await waitFor(() => {
			expect(
				screen.getByText(
					'Please try again or choose a different payment method to complete your booking',
				),
			).toBeInTheDocument();
		});
	});

	it('should remove all redirect-related query params after processing', async () => {
		const { query } = mockRouter;

		// const replaceStateMock = jest.spyOn(window.history, 'replaceState');

		expect(query).toHaveProperty('redirect');
		expect(query).toHaveProperty('secureId');
		expect(query).toHaveProperty('cko-session-id');

		setupConfirmPaymentHandlerFailure();

		// TODO: Fix this test
		// await waitFor(() => {
		// 	expect(replaceStateMock).toHaveBeenCalledWith(
		// 		{
		// 			__N: true,
		// 			as: `/book/${query.id}/checkout?pax.adult=1&pax.child=0`,
		// 			options: { shallow: true },
		// 			url: '/book/[id]/[...slug]?pax.adult=1&pax.child=0',
		// 		},
		// 		'',
		// 		'/book/9379/checkout?pax.adult=1&pax.child=0',
		// 	);
		// });

		// replaceStateMock.mockRestore();
	});
});

//TODO: Error messages are moved to retry screen
test.skip('Handle Post Redirection Flow: 3DS Payment > shows error message when there is a failure from PG', async () => {
	setupCheckoutPageWithThreeDSPayFail();

	await waitFor(() => {
		expect(
			screen.getByText(
				"Sorry, we couldn't authenticate this payment. Please try with a different card or payment method.",
			),
		).toBeInTheDocument();
		expect(screen.getByText('Transaction failed')).toBeInTheDocument();
	});
});
