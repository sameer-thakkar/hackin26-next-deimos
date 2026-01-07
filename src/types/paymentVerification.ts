import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';

/**
 * Type definition for /payment/verification page query parameters
 *
 * @property {string} [piid] - Payment itinerary ID (publicItineraryId). This is the route parameter from [piid] in the URL path
 * @property {string} ['cko-session-id'] - Session ID from Checkout.com Payment Gateway. This parameter is present when the payment gateway is Checkout.com
 * @property {string} [source] - Source of the redirect
 * @property {string} [redirect] - Legacy redirect type parameter (QUERY_PARAM.REDIRECT). Used in legacy flows and retry-payment. Values: '3DS_FAILURE', 'AFFIRM', 'FPX_ONLINE_BANKING', 'IDEAL_CHECKOUT', etc.
 * @property {string} [redirectType] - New redirect type parameter. Used in new payment verification flow. Represents the same value as 'redirect' but with a different parameter name for the new flow
 * @property {string} [redirectResult] - Redirect result from Adyen Payment Gateway. This parameter is present for Adyen gateway payments with methods such as Affirm, Card, and FPX
 * @property {string} [resultCode] - Result code from payment gateway
 * @property {string} [verificationStatus] - Verification status from Checkout.com gateway ('success' or 'fail')
 */
export type TPaymentVerificationQueryParams = {
	secureId?: string;
	'cko-session-id'?: string;
	source?: string;
	redirect?: string;
	redirectType?: string;
	redirectResult?: string;
	resultCode?: string;
	verificationStatus?: 'success' | 'fail';
};

export type TItineraryStatus =
	| 'FAILED'
	| 'PENDING'
	| 'DUMMY'
	| 'COMPLETED'
	| 'CANCELLED'
	| 'UNCAPTURED';

/**
 * Type definition for itinerary details
 */
export type TItineraryDetails = {
	status: TItineraryStatus;
	paymentGatewayType: TPaymentGatewayType;
	bookings: Array<{
		bookingUserFields: [];
		tourId: string;
		id: string;
		tourGroupId: number;
		itineraryExtraCharges: Array<Record<string, any>>;
		variantId?: number;
		inventoryLocalDate?: string;
		inventoryLocalTime?: string;
		guestNumbers?: Array<{
			type: string;
			persons: number;
		}>;
	}>;
	whatsappOptIn: boolean;
	failedReason?: {
		code?: string;
		title?: string;
		message?: string;
		localisedMessage?: string;
		metadata?: null;
		traceToken?: string;
	};
	paymentMethod: TPaymentMethod;
	pricePayableClientCurrencyAmount?: number;
	secureId?: string;
};

/**
 * Type definition for payment animation configuration props
 */
export type TPaymentAnimationProps = {
	paymentMethod?: TPaymentMethod;
	isFromMBs?: boolean;
	skipAnimation?: boolean;
};

export type TConfirmationPageData = Pick<
	TPaymentAnimationProps,
	'paymentMethod' | 'skipAnimation'
> & {
	isLoading: boolean;
	amount: number | undefined;
	tgid: string;
};
