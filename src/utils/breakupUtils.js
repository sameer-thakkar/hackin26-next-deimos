export const getBreakupObject = booking =>
	booking?.breakup?.[String(booking?.selectedVariantId)];

export const getBreakupByTourId = (booking, tourId) => {
	if (!booking) return undefined;
	return booking?.breakup?.[String(tourId)];
};

export const getPriceBreakup = breakup => {
	if (!breakup) return undefined;
	return breakup?.priceBreakup ? breakup?.priceBreakup : undefined;
};

export const getPricePayableBreakup = breakup =>
	breakup?.priceBreakup?.pricePayableBreakup;

export const getVariantBookingPriceBreakupList = breakup =>
	breakup?.priceBreakup?.variantBookingPriceBreakupList;

export const getBookingPriceBreakupList = breakup =>
	getVariantBookingPriceBreakupList(breakup)?.[0]?.bookingPriceBreakupList;

export const getFirstBookingPricePayableBreakup = breakup =>
	getBookingPriceBreakupList(breakup)?.[0]?.pricePayableBreakup;

export const getBookingPricePayableBreakup = (breakup, tourIndex) =>
	getBookingPriceBreakupList(breakup)?.[tourIndex]?.pricePayableBreakup;

export const getBookingPriceBreakupByPaxType = (breakup, tourId) =>
	getBookingPriceBreakupList(breakup)?.find(
		paxBreakup => paxBreakup?.tourId === Number(tourId),
	)?.priceBreakupByPaxType;

export const getPricePayableUsd = booking => {
	if (!booking) return null;
	return booking?.bookingResponse?.pricePayableUsd
		? booking?.bookingResponse?.pricePayableUsd
		: null;
};

export const getAdditionalInfoBreakup = breakup => {
	if (!breakup) return undefined;
	return breakup?.priceBreakup?.additionalInfo
		? breakup?.priceBreakup?.additionalInfo
		: undefined;
};

// Wallet credits that will be used for current booking.
export const getWalletCreditsUsedForBooking = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const walletObj = pricePayableBreakup
		? pricePayableBreakup.find(item => item?.type === 'WALLET')
		: undefined;
	return walletObj ? walletObj?.value * -1 : undefined;
};

export const getCashbackAmount = breakup => {
	if (!breakup) return null;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item?.type === 'CASHBACK')
		: null;
	return cashbackObj ? cashbackObj?.value : null;
};

export const getProductCashbackAmount = breakup => {
	if (!breakup) return null;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item?.type === 'CASHBACK')
		: undefined;
	const breakupDetails = cashbackObj
		? cashbackObj?.breakupDetails
		: undefined;
	const productCashback = breakupDetails
		? breakupDetails.find(item => item?.name === 'Product Cashback')
		: undefined;
	return productCashback ? productCashback?.value : undefined;
};

export const getCouponCashbackAmount = breakup => {
	if (!breakup) return undefined;
	const additionalInfo = getAdditionalInfoBreakup(breakup);
	const cashbackObj = additionalInfo
		? additionalInfo.find(item => item?.type === 'CASHBACK')
		: undefined;
	const breakupDetails = cashbackObj
		? cashbackObj?.breakupDetails
		: undefined;
	const couponCashback = breakupDetails
		? breakupDetails.find(item => item?.name === 'Coupon Cashback')
		: undefined;
	return couponCashback ? couponCashback?.value : undefined;
};

export const getDiscount = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const discountObj = pricePayableBreakup
		? pricePayableBreakup.find(item => item?.type === 'COUPON_DISCOUNT')
		: null;
	return discountObj ? discountObj?.value * -1 : null;
};

export const getInventoryDiscount = breakup => {
	if (!breakup) return null;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const discountObj = pricePayableBreakup
		? pricePayableBreakup.find(item => item?.type === 'HEADOUT_DISCOUNT')
		: null;
	return discountObj ? discountObj?.value * -1 : null;
};

export const getExtraChargesList = breakup => {
	if (!breakup) return undefined;
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	let extraCharges = pricePayableBreakup?.find(
		item => item?.type === 'EXTRA_CHARGES',
	);
	if (!extraCharges) {
		const bookingPricePayable = getFirstBookingPricePayableBreakup(breakup);
		extraCharges = bookingPricePayable?.find(
			item => item?.type === 'EXTRA_CHARGES',
		);
	}
	return extraCharges?.breakupDetails;
};

export const getBillableCurrency = breakup => {
	if (!breakup) return undefined;
	return breakup?.billablePrice?.currency
		? breakup?.billablePrice?.currency
		: undefined;
};

export const getBillablePrice = breakup => {
	if (!breakup) return null;
	const billablePrice = breakup?.billablePrice?.value;
	return billablePrice || billablePrice === 0 ? billablePrice : null;
};

export const getCurrency = breakup => {
	if (!breakup) return undefined;
	return breakup?.priceBreakup?.currency
		? breakup?.priceBreakup?.currency
		: undefined;
};

export const getPricePayable = breakup => {
	if (!breakup) return null;
	const pricePayable = breakup?.priceBreakup?.pricePayable;
	return pricePayable || pricePayable === 0 ? pricePayable : null;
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
		currency?.code === bCurrency?.code
	)
		return undefined;
	return parseFloat(price) >= parseFloat(bPrice)
		? `1 ${bCurrency?.symbol} = ${parseFloat(price / bPrice).toFixed(4)} ${
				currency?.symbol
		  }`
		: `1 ${currency?.symbol} = ${parseFloat(bPrice / price).toFixed(4)} ${
				bCurrency?.symbol
		  }`;
};

export const getOriginalPrice = breakup => {
	if (!breakup) return undefined;
	return breakup?.priceBreakup?.originalPrice
		? breakup?.priceBreakup?.originalPrice
		: undefined;
};

export const getFinalPrice = breakup => {
	if (!breakup) return undefined;
	return breakup?.priceBreakup?.finalPrice
		? breakup?.priceBreakup?.finalPrice
		: undefined;
};

export const getUsingCoupon = breakup => {
	if (!breakup) return undefined;
	return breakup?.usingCoupon ? breakup?.usingCoupon : undefined;
};

export const getCouponError = breakup => {
	if (!breakup) return undefined;
	return breakup?.couponError ? breakup?.couponError : undefined;
};

export const getRetailPriceInUSD = breakup => {
	if (!breakup) return undefined;
	return breakup?.breakupMetaData?.totalRetailPriceInUSD
		? breakup?.breakupMetaData?.totalRetailPriceInUSD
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

export const getPaxSelectionGuide = breakup => {
	if (!breakup) return null;
	return breakup?.breakupMetaData?.paxSelectionGuide;
};

export const getPaxSelectionGuideMap = breakup => {
	if (!breakup) return null;
	const paxSelectionGuide = getPaxSelectionGuide(breakup);
	const paxSelectionMap = {};
	if (paxSelectionGuide) {
		paxSelectionGuide.forEach(
			metadata => (paxSelectionMap[metadata.tourId] = metadata),
		);
	}
	return paxSelectionMap;
};

export const getCancellationPolicyMap = breakup => {
	if (!breakup) return null;
	return breakup?.breakupMetaData?.cancellationPolicy;
};
