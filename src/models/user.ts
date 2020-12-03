import { Record } from 'immutable';
import Currency from './currency';
import MarkupDetails from './markupDetails';

export enum ProfileType {
	CUSTOMER = 'CUSTOMER',
	DISTRIBUTION_PARTNER = 'DISTRIBUTION_PARTNER',
	ANONYMOUS = 'ANONYMOUS',
}

class User extends Record(
	{
		affiliateDetails: null,
		baseCurrency: null,
		customerId: null,
		email: null,
		imageUrl: null,
		landingUrl: null,
		name: '',
		phoneNumber: '',
		referralToken: null,
		userProfileType: ProfileType.ANONYMOUS,
		walletCredits: null,
		walletCurrency: null,
		walletToBaseCurrencyConversionRate: null,
	},
	'User',
) {
	public customerId: number;
	public email: string;
	public imageUrl?: string;
	public landingUrl?: string;
	public name: string;
	public phoneNumber: string;
	public referralToken: string;
	public walletCredits: number;
	public walletCurrency: Currency;
	public baseCurrency?: Currency;
	public walletToBaseCurrencyConversionRate?: number;
	public userProfileType: ProfileType;
	public affiliateDetails?: MarkupDetails;
}

export default User;
