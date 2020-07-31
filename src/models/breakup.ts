import { List, Record } from 'immutable';
import Currency from './currency';

class BreakupItems extends Record(
	{
		name: null,
		value: null,
	},
	'BreakupItems',
) {
	public name: string;
	public value: number;
}

class PricePayableBreakup extends Record(
	{
		breakupDetails: List<BreakupItems>([]),
		name: null,
		type: null,
		value: null,
	},
	'PricePayableBreakup',
) {
	public type: string;
	public value: number;
	public breakupDetails?: List<BreakupItems>;
	public name: string;
}

class AdditionalInfo extends Record(
	{
		breakupDetails: null,
		name: null,
		type: null,
		value: null,
	},
	'AdditionalInfo',
) {
	public type: string;
	public value: number;
	public breakupDetails?: List<BreakupItems>;
	public name: string;
}

class PriceBreakup extends Record(
	{
		additionalInfo: List<AdditionalInfo>([]),
		currency: null,
		finalPrice: null,
		originalPrice: null,
		pricePayable: null,
		pricePayableBreakup: List<PricePayableBreakup>([]),
	},
	'PriceBreakup',
) {
	public currency: Currency;
	public originalPrice: number;
	public finalPrice: number;
	public pricePayableBreakup?: List<PricePayableBreakup>;
	public pricePayable: number;
	public additionalInfo?: List<AdditionalInfo>;
}

class ErrorObject extends Record(
	{
		code: null,
		message: null,
		title: null,
	},
	'ErrorObject',
) {
	public code?: string;
	public title?: string;
	public message?: string;
}

class CouponError extends Record(
	{
		error: new ErrorObject(),
	},
	'CouponError',
) {
	public error?: ErrorObject;
}

class BillablePrice extends Record(
	{
		currency: new Currency(),
		value: null,
	},
	'BillablePrice',
) {
	public currency: Currency;
	public value: number;
}

class BreakupMetaData extends Record(
	{
		totalRetailPriceInUSD: null,
		couponDiscountInUSD: 0,
	},
	'BreakupMetaData',
) {
	public totalRetailPriceInUSD: number;
	public couponDiscountInUSD: number;
}

class Breakup extends Record(
	{
		billablePrice: new BillablePrice(),
		breakupMetaData: new BreakupMetaData(),
		couponError: new CouponError(),
		priceBreakup: new PriceBreakup(),
		usingCoupon: false,
	},
	'Breakup',
) {
	public billablePrice?: BillablePrice;
	public breakupMetaData?: BreakupMetaData;
	public couponError?: CouponError;
	public priceBreakup?: PriceBreakup;
	public usingCoupon: boolean;
}

export default Breakup;
