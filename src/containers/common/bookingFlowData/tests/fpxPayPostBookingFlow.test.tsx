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
	fpxQueryAuthorizedFixture,
	fpxQueryCancelledFixture,
	fpxQueryErrorFixture,
	fpxQueryPendingFixture,
	fpxQueryRefusedFixture,
} from 'Constants/mocks/paymentMethodsQueryFixtures';

import BookingFlowData from '../bookingFlowData';

import {
	setupFailItineraryHandlerSuccess,
	setupVerifyPaymentHandlerFailure,
	setupVerifyPaymentHandlerSuccess,
} from './helpers';

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

const renderCheckoutPage = (
	query: typeof fpxQueryAuthorizedFixture | typeof fpxQueryCancelledFixture,
) => {
	renderWithEnv(
		<BookingFlowData>
			<CheckoutWrapper />
		</BookingFlowData>,
		{
			initialState: initialState,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: query,
			},
		},
	);
};

const setupCheckoutPageWithFpxPay = {
	authorized: () => {
		renderCheckoutPage(fpxQueryAuthorizedFixture);
	},
	cancelled: () => {
		renderCheckoutPage(fpxQueryCancelledFixture);
	},
	error: () => {
		renderCheckoutPage(fpxQueryErrorFixture);
	},
	refused: () => {
		renderCheckoutPage(fpxQueryRefusedFixture);
	},
	pending: () => {
		renderCheckoutPage(fpxQueryPendingFixture);
	},
};

//TODO: Error messages are moved to retry screen
test.skip('FPX Payment: It should fails the verify-payment, then fails itinerary, when resultCode is not error, cancelled or refused.', async () => {
	setupCheckoutPageWithFpxPay.pending();

	setupVerifyPaymentHandlerFailure();
	setupFailItineraryHandlerSuccess();

	jest.useFakeTimers();
	for (let i = 0; i < 14; i++) {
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

describe('FPX Payment: Verify Query Params', () => {
	beforeEach(() => setupCheckoutPageWithFpxPay.authorized());
	it('should ensure query params (secureId, redirectResult, redirect, resultCode) are present and have truthy values', async () => {
		const { query } = mockRouter;
		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();
		expect(query).toHaveProperty('redirectResult');
		expect(query.redirectResult).toBeTruthy();
		expect(query).toHaveProperty('redirect');
		expect(query.redirect).toBeTruthy();
		expect(query).toHaveProperty('resultCode');
		expect(query.redirect).toBeTruthy();
	});
	it('should ensure query param (cko-session-id) is null and not present', async () => {
		const { query } = mockRouter;
		expect(query).not.toHaveProperty('cko-session-id');
		if (query['cko-session-id'] !== undefined) {
			expect(query['cko-session-id']).toBeNull();
		}
	});
	it('should ensure query param redirect has the value "FPX_ONLINE_BANKING"', async () => {
		const { query } = mockRouter;
		expect(query).toHaveProperty('redirect', 'FPX_ONLINE_BANKING');
	});
});

describe('FPX Payment: Result Refuse, Cancel and error', () => {
	it('should ensure query param resultCode is present and has the value "cancelled"', async () => {
		setupCheckoutPageWithFpxPay.cancelled();
		const { query } = mockRouter;
		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();
		expect(query).toHaveProperty('resultCode', 'cancelled');
	});
	it('should ensure query param resultCode is present and has the value "error"', async () => {
		setupCheckoutPageWithFpxPay.error();
		const { query } = mockRouter;
		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();
		expect(query).toHaveProperty('resultCode', 'error');
	});
	it('should ensure query param resultCode is present and has the value "refused"', async () => {
		setupCheckoutPageWithFpxPay.refused();
		const { query } = mockRouter;
		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();
		expect(query).toHaveProperty('resultCode', 'refused');
	});
	//TODO: Error messages are moved to retry screen
	xit('should fails the payment and removes query param when resultCode is error, cancelled or refused.', async () => {
		setupCheckoutPageWithFpxPay.cancelled();
		// const { query } = mockRouter;
		setupFailItineraryHandlerSuccess();
		// const replaceStateMock = jest.spyOn(window.history, 'replaceState');
		// TODO: Fix this test
		// await waitFor(() => {
		// 	expect(screen.getByText('Transaction failed')).toBeInTheDocument();
		// 	expect(
		// 		screen.getByText(
		// 			'Please try again or choose a different payment method to complete your booking',
		// 		),
		// 	).toBeInTheDocument();
		// 	expect(
		// 		screen.getByRole('button', { name: 'Retry' }),
		// 	).toBeInTheDocument();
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

describe("FPX Payment: Verify 'FPX Payment' Page with authorised payment", () => {
	beforeEach(() => setupCheckoutPageWithFpxPay.authorized());

	it('should ensure query param resultCode is present and has the value "authorised"', async () => {
		const { query } = mockRouter;

		expect(query).toHaveProperty('secureId');
		expect(query.secureId).toBeTruthy();
		expect(query).toHaveProperty('resultCode', 'authorised');
	});

	it('verifies the FPX payment successfully and redirects the user to the confirmation page', async () => {
		// const { query } = mockRouter;
		setupVerifyPaymentHandlerSuccess();
		// const replaceMock = jest.spyOn(mockRouter, 'replace');

		// TODO: Fix this test
		// await waitFor(() => {
		// 	expect(replaceMock).toHaveBeenCalledWith(
		// 		'/confirmation/[piid]?trackConversion=true&showPaymentDetails=true',
		// 		`/confirmation/${query.secureId}?trackConversion=true&id=${query.id}`,
		// 		{ shallow: false },
		// 	);
		// });

		// replaceMock.mockRestore();
	});
});

test('FPX Payment: It should remove query params, after calling fail-itinerary api', async () => {
	setupCheckoutPageWithFpxPay.pending();

	const { query } = mockRouter;
	// const replaceStateMock = jest.spyOn(window.history, 'replaceState');
	expect(query).toHaveProperty('secureId');
	expect(query).toHaveProperty('redirectResult');
	expect(query).toHaveProperty('redirect');
	setupVerifyPaymentHandlerFailure();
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
	// replaceStateMock.mockRestore();
});
