// @ts-expect-error TS(7016): Could not find a declaration file for module 'lodash.clonedeep'
import cloneDeep from 'lodash.clonedeep';
import { renderHookWithEnv } from 'Tests/helper';

import { getQueryFromURLByName } from 'Utils/urlUtils';

import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import { useBookingReqProcessingStatus } from '../useBookingReqProcessingStatus';

jest.mock('Utils/urlUtils', () => ({
	getQueryFromURLByName: jest.fn(),
}));

describe('useBookingReqProcessingStatus', () => {
	const mockProduct =
		initialStateForSelectMultiDate.pricingStore.byProductId['9379'];
	const mockPricing =
		initialStateForSelectMultiDate.pricingStore.byProductId['9379'];

	const mockBooking = cloneDeep({
		...initialStateForSelectMultiDate.bookings['9379'],
		bookingResponse: { status: BOOKING_STATUS.PENDING },
		paymentError: null,
	});

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return false when required objects are empty or undefined', () => {
		const { result } = renderHookWithEnv(useBookingReqProcessingStatus, {
			product: {},
			booking: undefined,
			pricing: undefined,
			supportedPaymentMethods: [],
		});

		expect(result.current.isBookingStatusPending).toBe(false);
		expect(result.current.paymentError).toBeUndefined();
	});

	it('should return isBookingStatusPending true when status is PENDING', () => {
		const { result } = renderHookWithEnv(useBookingReqProcessingStatus, {
			product: mockProduct,
			booking: mockBooking,
			pricing: mockPricing,
			supportedPaymentMethods: [],
		});

		expect(result.current.isBookingStatusPending).toBe(true);
		expect(result.current.paymentError).toBeNull();
	});

	it('should return isBookingStatusPending true when redirect type is FPX_ONLINE_BANKING', () => {
		(getQueryFromURLByName as jest.Mock).mockReturnValue(
			PAYMENT_METHOD.FPX_ONLINE_BANKING,
		);

		const { result } = renderHookWithEnv(useBookingReqProcessingStatus, {
			product: mockProduct,
			booking: {
				...mockBooking,
				bookingResponse: { status: BOOKING_STATUS.SUCCESSFUL },
			},
			supportedPaymentMethods: [],
		});

		expect(result.current.isBookingStatusPending).toBe(true);
	});

	it('should return isBookingStatusPending true for PayPal with UNCAPTURED status', () => {
		const { result } = renderHookWithEnv(useBookingReqProcessingStatus, {
			product: mockProduct,
			booking: {
				...mockBooking,
				bookingResponse: { status: BOOKING_STATUS.UNCAPTURED },
			},
			supportedPaymentMethods: [
				{
					paymentMethod: 'PAYPAL_CHECKOUT',
					paymentGatewayType: 'CHECKOUT',
					paymentGateway: 'CHECKOUT_EU',
					displayName: 'PayPal',
					customFields: [],
				},
			],
		});

		expect(result.current.isBookingStatusPending).toBe(true);
	});

	it('should handle payment error', () => {
		const paymentError = 'Payment failed';
		const { result } = renderHookWithEnv(useBookingReqProcessingStatus, {
			product: mockProduct,
			booking: { ...mockBooking, paymentError },
			supportedPaymentMethods: [],
		});

		expect(result.current.paymentError).toBe(paymentError);
	});
});
