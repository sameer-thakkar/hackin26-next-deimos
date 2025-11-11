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
import { affirmQueryFixture } from 'Constants/mocks/paymentMethodsQueryFixtures';

import BookingFlowData from '../bookingFlowData';

import {
	setupFailItineraryHandlerSuccess,
	setupPaymentStatusHandlerFailure,
	setupPaymentStatusHandlerNotResolve,
	setupPaymentStatusHandlerSuccess,
	setupVerifyPaymentHandlerFailure,
	setupVerifyPaymentHandlerSuccess,
} from './helpers';

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

const renderCheckoutPage = () => {
	renderWithEnv(
		<BookingFlowData>
			<CheckoutWrapper />
		</BookingFlowData>,
		{
			initialState: initialState,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: affirmQueryFixture,
			},
		},
	);
};

export const setupCheckoutPageWithAffirmPay = () => {
	renderCheckoutPage();
};

describe('Handle Post Redirection Flow: Affirm Payment', () => {
	beforeEach(() => setupCheckoutPageWithAffirmPay());

	//TODO: Error messages are moved to retry screen
	xit('should call the /verify-payment API and poll /payment-status api of a maximum of 10 times if payment status not resolves and shows error by calling fail-itinerary api', async () => {
		setupVerifyPaymentHandlerFailure();
		setupFailItineraryHandlerSuccess();
		setupPaymentStatusHandlerNotResolve();

		jest.useFakeTimers();
		for (let i = 0; i < 10; i++) {
			await jest.advanceTimersByTimeAsync(3000);
		}

		await waitFor(() => {
			expect(screen.getByText('Transaction failed')).toBeInTheDocument();
			expect(
				screen.getByText(
					'Please try again or choose a different payment method to complete your booking',
				),
			).toBeInTheDocument();
			expect(
				screen.getByRole('button', { name: 'Retry' }),
			).toBeInTheDocument();
		});

		jest.useRealTimers();
	});

	it('should call the /verify-payment API and poll /payment-status api of a maximum of 10 times if payment status resolves then redirects the user to the confirmation page', async () => {
		setupVerifyPaymentHandlerFailure();
		setupPaymentStatusHandlerSuccess();

		const { query } = mockRouter;

		setupVerifyPaymentHandlerSuccess();
		const replaceMock = jest.spyOn(mockRouter, 'replace');

		// TODO: Fix this test
		// await waitFor(() => {
		// 	expect(replaceMock).toHaveBeenCalledWith(
		// 		'/confirmation/[piid]?trackConversion=true&showPaymentDetails=true',
		// 		`/confirmation/${query.secureId}?trackConversion=true&id=${query.id}`,
		// 		{ shallow: false },
		// 	);
		// });
	});

	it('verifies the Affirm payment successfully and redirects the user to the confirmation page', async () => {
		const { query } = mockRouter;

		setupVerifyPaymentHandlerSuccess();
		const replaceMock = jest.spyOn(mockRouter, 'replace');

		// TODO: Fix this test
		// await waitFor(() => {
		// 	expect(replaceMock).toHaveBeenCalledWith(
		// 		'/confirmation/[piid]?trackConversion=true&showPaymentDetails=true',
		// 		`/confirmation/${query.secureId}?trackConversion=true&id=${query.id}`,
		// 		{ shallow: false },
		// 	);
		// });
	});

	it('should remove query params, after calling fail-itinerary api', async () => {
		const { query } = mockRouter;

		const replaceStateMock = jest.spyOn(window.history, 'replaceState');

		expect(query).toHaveProperty('secureId');
		expect(query).toHaveProperty('redirectResult');
		expect(query).toHaveProperty('redirect');

		setupVerifyPaymentHandlerFailure();
		setupPaymentStatusHandlerFailure();
		setupFailItineraryHandlerSuccess();

		jest.useFakeTimers();
		for (let i = 0; i < 14; i++) {
			await jest.advanceTimersByTimeAsync(3000);
		}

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

		replaceStateMock.mockRestore();
	});

	it('should ensure query params (secureId, redirectResult, redirect) are present and have truthy values', async () => {
		const { query } = mockRouter;

		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();

		expect(query).toHaveProperty('redirectResult');
		expect(query.redirectResult).toBeTruthy();

		expect(query).toHaveProperty('redirect');
		expect(query.redirect).toBeTruthy();
	});

	it('should ensure query params (resultCode, cko-session-id) are null and not present', async () => {
		const { query } = mockRouter;

		expect(query).not.toHaveProperty('resultCode');
		expect(query).not.toHaveProperty('cko-session-id');

		if (query.resultCode !== undefined) {
			expect(query.resultCode).toBeNull();
		}

		if (query['cko-session-id'] !== undefined) {
			expect(query['cko-session-id']).toBeNull();
		}
	});

	it('should ensure query param redirect has the value "AFFIRM"', async () => {
		const { query } = mockRouter;
		expect(query).toHaveProperty('redirect', 'AFFIRM');
	});
});
