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

class PriceBreakupByPaxType extends Record(
	{
		// count: 0,
		listingPrice: null,
		retailPrice: null,
	},
	'PriceBreakupByPaxType',
) {
	// public count: number;
	public listingPrice: number;
	public retailPrice: number;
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

class BookingPriceBreakup extends Record(
	{
		finalPrice: null,
		originalPrice: null,
		priceBreakupByPaxType: null,
		pricePayableBreakup: List<PricePayableBreakup>([]),
	},
	'BookingPriceBreakup',
) {
	public finalPrice: number;
	public originalPrice: number;
	public priceBreakupByPaxType?: Map<string, PriceBreakupByPaxType>;
	public pricePayableBreakup?: List<PricePayableBreakup>;
}

class VariantBookingPriceBreakup extends Record(
	{
		bookingPriceBreakupList: List<BookingPriceBreakup>([]),
	},
	'VariantBookingPriceBreakup',
) {
	public bookingPriceBreakupList?: List<BookingPriceBreakup>;
}

class PriceBreakup extends Record(
	{
		additionalInfo: List<AdditionalInfo>([]),
		variantBookingPriceBreakupList: List<VariantBookingPriceBreakup>([]),
		currency: null,
		pricePayable: null,
		pricePayableBreakup: List<PricePayableBreakup>([]),
	},
	'PriceBreakup',
) {
	public additionalInfo?: List<AdditionalInfo>;
	public variantBookingPriceBreakupList?: List<VariantBookingPriceBreakup>;
	public currency: Currency;
	public pricePayable: number;
	public pricePayableBreakup?: List<PricePayableBreakup>;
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
