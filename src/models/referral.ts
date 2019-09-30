import { Record } from 'immutable';
import Currency from './currency';

export class ReferralInformation extends Record({
	bookingReferralCredits: null,
	currencyCode: null,
	currencyToCurrentUserCurrencyConversionRate: null,
	currentUserCurrencyCode: null,
	imageUrl: null,
	localSymbol: null,
	name: null,
	signupReferralCredits: null,
}) {
	public name: string;
	public imageUrl: string;
	public signupReferralCredits?: number | string;
	public bookingReferralCredits?: number | string;
	public currencyCode: string;
	public localSymbol: string;
	public currentUserCurrencyCode?: string;
	public currencyToCurrentUserCurrencyConversionRate?: number;

	constructor(props) {
		super(props);
	}
}

// Not used, just for reference what we get after the API call

export class ReferralUsageInformation extends Record({
	success: null,
	transactionAmount: null,
	transactionType: null,
	walletAmount: null,
	walletCurrency: null,
}) {
	public success: boolean;
	public walletAmount?: number | string;
	public transactionAmount?: number | string;
	public walletCurrency: Currency;
	public transactionType: string;

	constructor(props) {
		super(props);
	}
}
