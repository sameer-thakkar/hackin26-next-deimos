export type BreakupResponse = {
	priceBreakup: PriceBreakup;
	billablePrice: BillablePrice;
	userBillablePrice: UserBillablePrice;
	usingCoupon: boolean;
	appliedCoupon: null;
	couponError: null;
	breakupMetaData: BreakupMetaData;
	priceDelta?: number;
};

export type BillablePrice = {
	currency: Currency;
	value: number;
};

export type UserBillablePrice = {
	currency: string;
	value: number;
};

export type Currency = {
	code: string;
	currencyName: string;
	symbol: string;
	localSymbol: string;
	precision: number;
	currency: string;
};

export type BreakupMetaData = {
	totalRetailPriceInUSD: number;
	couponDiscountInUSD: number;
};

export type PriceBreakup = {
	currency: Currency;
	variantBookingPriceBreakupList: {
		bookingPriceBreakupList: BookingPriceBreakupList[];
	}[];
	variantBookingPriceBreakupByTourId: Record<string, BookingPriceBreakupList>;
	pricePayableBreakup: AdditionalInfo[];
	pricePayable: number;
	additionalInfo: AdditionalInfo[];
	originalPrice: number;
};

export type AdditionalInfo = {
	type: string;
	value: number;
	breakupDetails: {
		name: string;
		value: number;
	}[];
	name: string;
};

export type BookingPriceBreakupList = {
	originalPrice: number;
	finalPrice: number;
	pricePayableBreakup: AdditionalInfo[];
	priceBreakupByPaxType: {
		[paxType: string]: {
			count: number;
			retailPrice: number;
			listingPrice: number;
		};
	};
	tourId: number;
	priceBreakupBySeatId: any;
};
