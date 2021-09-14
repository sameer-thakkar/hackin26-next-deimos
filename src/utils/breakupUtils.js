export const getBreakupObject = booking =>
	booking?.getIn(['breakup', String(booking?.get('selectedVariantId'))]);

export const getBreakupByTourId = (booking, tourId) => {
	if (!booking) return undefined;
	return booking.getIn(['breakup', String(tourId)]);
};

export const getPriceBreakup = breakup => {
	if (!breakup) return undefined;
	return breakup.has('priceBreakup')
		? breakup.get('priceBreakup')
		: undefined;
};

export const getPricePayableBreakup = breakup =>
	breakup?.get('priceBreakup')?.get('pricePayableBreakup');

export const getVariantBookingPriceBreakupList = breakup =>
	breakup?.get('priceBreakup')?.get('variantBookingPriceBreakupList');

export const getBookingPriceBreakupList = breakup =>
	getVariantBookingPriceBreakupList(breakup)
		?.get(0)
		?.get('bookingPriceBreakupList');

export const getFirstBookingPricePayableBreakup = breakup =>
	getBookingPriceBreakupList(breakup)?.get(0)?.get('pricePayableBreakup');

export const getBookingPricePayableBreakup = (breakup, tourIndex) =>
	getBookingPriceBreakupList(breakup)
		?.get(tourIndex)
		?.get('pricePayableBreakup');

export const getBookingPriceBreakupByPaxType = (breakup, tourId) =>
	getBookingPriceBreakupList(breakup)
		?.find(paxBreakup => paxBreakup.get('tourId') === Number(tourId))
		?.get('priceBreakupByPaxType');

export const getPricePayableUsd = booking => {
	if (!booking) return null;
	return booking.hasIn(['bookingResponse', 'pricePayableUsd'])
		? booking.getIn(['bookingResponse', 'pricePayableUsd'])
		: null;
};

export const getAdditionalInfoBreakup = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['priceBreakup', 'additionalInfo'])
		? breakup.getIn(['priceBreakup', 'additionalInfo'])
		: undefined;
};

// Wallet credits that will be used for current booking.
export const getWalletCreditsUsedForBooking = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const walletObj = pricePayableBreakup
		? pricePayableBreakup.find(item => item.get('type') === 'WALLET')
		: undefined;
	return walletObj ? walletObj.get('value') * -1 : undefined;
};

export const getCashbackAmount = breakup => {
	if (!breakup) return null;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item.get('type') === 'CASHBACK')
		: null;
	return cashbackObj ? cashbackObj.get('value') : null;
};

export const getProductCashbackAmount = breakup => {
	if (!breakup) return null;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item.get('type') === 'CASHBACK')
		: undefined;
	const breakupDetails = cashbackObj
		? cashbackObj.get('breakupDetails')
		: undefined;
	const productCashback = breakupDetails
		? breakupDetails.find(item => item.get('name') === 'Product Cashback')
		: undefined;
	return productCashback ? productCashback.get('value') : undefined;
};

export const getCouponCashbackAmount = breakup => {
	if (!breakup) return undefined;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item.get('type') === 'CASHBACK')
		: undefined;
	const breakupDetails = cashbackObj
		? cashbackObj.get('breakupDetails')
		: undefined;
	const couponCashback = breakupDetails
		? breakupDetails.find(item => item.get('name') === 'Coupon Cashback')
		: undefined;
	return couponCashback ? couponCashback.get('value') : undefined;
};

export const getDiscount = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const discountObj = pricePayableBreakup
		? pricePayableBreakup.find(
				item => item.get('type') === 'COUPON_DISCOUNT',
		  )
		: null;
	return discountObj ? discountObj.get('value') * -1 : null;
};

export const getInventoryDiscount = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const discountObj = pricePayableBreakup
		? pricePayableBreakup.find(
				item => item.get('type') === 'HEADOUT_DISCOUNT',
		  )
		: null;
	return discountObj ? discountObj.get('value') * -1 : null;
};

export const getExtraChargesList = breakup => {
	if (!breakup) return undefined;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	let extraCharges = pricePayableBreakup?.find(
		item => item.get('type') === 'EXTRA_CHARGES',
	);
	if (!extraCharges) {
		const bookingPricePayable = getFirstBookingPricePayableBreakup(breakup);
		extraCharges = bookingPricePayable?.find(
			item => item.get('type') === 'EXTRA_CHARGES',
		);
	}
	return extraCharges?.get('breakupDetails');
};

export const getBillableCurrency = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['billablePrice', 'currency'])
		? breakup.getIn(['billablePrice', 'currency'])
		: undefined;
};

export const getBillablePrice = breakup => {
	if (!breakup) return null;
	return breakup.hasIn(['billablePrice', 'value'])
		? breakup.getIn(['billablePrice', 'value'])
		: null;
};

export const getCurrency = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['priceBreakup', 'currency'])
		? breakup.getIn(['priceBreakup', 'currency'])
		: undefined;
};

export const getPricePayable = breakup => {
	if (!breakup) return null;
	return breakup.hasIn(['priceBreakup', 'pricePayable'])
		? breakup.getIn(['priceBreakup', 'pricePayable'])
		: null;
};

export const getConversionString = breakup => {
	if (!breakup) return undefined;
	const currency = getCurrency(breakup);
	const price = getPricePayable(breakup);
	const bCurrency = getBillableCurrency(breakup);
	const bPrice = getBillablePrice(breakup);
	if (
		!currency ||
		!bCurrency ||
		!price ||
		!bPrice ||
		currency.get('code') === bCurrency.get('code')
	)
		return undefined;
	return parseFloat(price) >= parseFloat(bPrice)
		? `1 ${bCurrency.get('symbol')} = ${parseFloat(price / bPrice).toFixed(
				4,
		  )} ${currency.get('symbol')}`
		: `1 ${currency.get('symbol')} = ${parseFloat(bPrice / price).toFixed(
				4,
		  )} ${bCurrency.get('symbol')}`;
};

export const getOriginalPrice = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['priceBreakup', 'originalPrice'])
		? breakup.getIn(['priceBreakup', 'originalPrice'])
		: undefined;
};

export const getFinalPrice = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['priceBreakup', 'finalPrice'])
		? breakup.getIn(['priceBreakup', 'finalPrice'])
		: undefined;
};

export const getUsingCoupon = breakup => {
	if (!breakup) return undefined;
	return breakup.has('usingCoupon') ? breakup.get('usingCoupon') : undefined;
};

export const getCouponError = breakup => {
	if (!breakup) return undefined;
	return breakup.has('couponError') ? breakup.get('couponError') : undefined;
};

export const getRetailPriceInUSD = breakup => {
	if (!breakup) return undefined;
	return breakup.hasIn(['breakupMetaData', 'totalRetailPriceInUSD'])
		? breakup.getIn(['breakupMetaData', 'totalRetailPriceInUSD'])
		: undefined;
};

/* Saved price =  inventory discount + coupon discount */
export const getPriceSaved = breakup =>
	getInventoryDiscount(breakup) + getDiscount(breakup);

export const getTotalPriceOfSeats = (seats, currency) => {
	if (Array.isArray(seats) && seats.length) {
		let totalPrice = 0;
		for (let i = 0; i < seats.length; i++) {
			totalPrice += Number(seats[i].price);
		}
		return `${currency}${totalPrice.toFixed(2)}`;
	}
	return '';
};

export const getHeadoutDiscountPercentage = booking => {
	if (!booking) return 0;

	const breakup = getBreakupObject(booking);
	const pricePayable = getPricePayable(breakup);
	const inventoryDiscount = getInventoryDiscount(breakup);

	return inventoryDiscount
		? parseInt(
				(inventoryDiscount / (pricePayable + inventoryDiscount)) * 100,
		  )
		: 0;
};
