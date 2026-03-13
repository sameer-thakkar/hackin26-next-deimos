import React, { Fragment } from 'react';

import BookingFeeSection from 'Containers/common/bookingFeeSection';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { SavedMoneySvg } from 'Assets/svg/checkout';

import {
	getBillableCurrency,
	getBookingPriceBreakupList,
	getCouponCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getInventoryDiscount,
	getPricePayable,
	getPriceSaved,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isCouponTypeBOGO } from 'Utils/promoUtils';

import { strings } from 'Constants/strings';

import ExtraChargesList from './extraChargesList';
import {
	BreakupLabel,
	BreakupRow,
	BreakupValue,
	SavedBooster,
	Separator,
	TotalPayableWrapper,
} from './styles';

const BookingPriceBreakup = (props: any) => {
	const {
		breakup,
		isStickyVariant,
		host,
		isCombo,
		booking,
		showInventoryDiscount = true,
	} = props;
	const inventoryDiscount = showInventoryDiscount
		? getInventoryDiscount(breakup)
		: null;
	const currency = getCurrency(breakup);
	const inventoryDiscountAsString = formatPrice(inventoryDiscount, currency);
	const promoCodeLabel = isCouponTypeBOGO(booking)
		? strings.B1G1
		: strings.CMN_PROMO_CODE;
	const discountLabel = isNonHeadoutWhitelabel({ host })
		? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
		: strings.CMN_HEADOUT_DISCOUNT;

	const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
	const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
	const promoCodeDiscount = getDiscount(breakup);
	const couponCashback = getCouponCashbackAmount(breakup);
	const couponDiscountAsString = formatPrice(promoCodeDiscount, currency);
	const listingPricePayable = getPricePayable(breakup);
	const retailPricePayable =
		getBookingPriceBreakupList(breakup)?.[0]?.originalPrice;
	const formattedRetailPrice = retailPricePayable
		? formatPrice(retailPricePayable, currency)
		: null;
	const formattedListingPrice = formatPrice(listingPricePayable, currency);
	const priceSavedAmount = getPriceSaved(breakup);
	const priceSavedAsString = formatPrice(priceSavedAmount, currency);
	const billableCurrency = getBillableCurrency(breakup);
	const hasExtraCharges = getExtraChargesList(breakup)?.length;

	return (
		<Fragment>
			<Conditional
				if={
					hasExtraCharges ||
					walletCreditsUsed ||
					promoCodeDiscount ||
					couponCashback ||
					// @ts-expect-error TS(2531): Object is possibly 'null'.
					inventoryDiscount > 0
				}
			>
				<Separator noMargin dashed />
			</Conditional>
			{isCombo ? (
				<BookingFeeSection />
			) : (
				<ExtraChargesList
					isSelectScreenExperiment={booking?.isExperimentalFlow}
					breakup={breakup}
				/>
			)}

			{/* @ts-expect-error TS(2531): Object is possibly 'null'. */}
			<Conditional if={inventoryDiscount > 0}>
				<BreakupRow>
					<BreakupLabel className='block item-name tea-green'>
						{discountLabel}
					</BreakupLabel>
					<BreakupValue className='block lighter value tea-green'>
						- {inventoryDiscountAsString}
					</BreakupValue>
				</BreakupRow>
			</Conditional>

			<Conditional if={walletCreditsUsed}>
				<BreakupRow>
					<BreakupLabel className='block item-name tea-green'>
						{strings.CMN_HEADOUT_WALLET}
					</BreakupLabel>
					<BreakupValue className='block lighter value tea-green'>
						- {walletCreditsAsString}
					</BreakupValue>
				</BreakupRow>
			</Conditional>
			{promoCodeDiscount || couponCashback ? (
				<BreakupRow>
					<BreakupLabel hasIcon className='tea-green'>
						{promoCodeLabel}
					</BreakupLabel>
					<BreakupValue className='block tea-green value'>
						{promoCodeDiscount
							? `- ${couponDiscountAsString}`
							: `${
									billableCurrency
										? billableCurrency?.localSymbol
										: ''
							  }0`}
					</BreakupValue>
				</BreakupRow>
			) : null}
			<Separator noMargin />

			<TotalPayableWrapper>
				<div className='payable-title'>
					{strings.CP_TOTAL_PAYABLE}
					<Conditional if={isStickyVariant && priceSavedAmount > 0}>
						<SavedBooster>
							<SavedMoneySvg className='saved-money' />
							<LSpan className='block'>
								{strings.YOU_SAVED} {priceSavedAsString}
							</LSpan>
						</SavedBooster>
					</Conditional>
				</div>
				<div className='payable-value'>
					{formattedListingPrice}
					<Conditional
						if={
							formattedRetailPrice !== null &&
							listingPricePayable < retailPricePayable
						}
					>
						<div className='payable-value-scratch-price'>
							{formattedRetailPrice}
						</div>
					</Conditional>
				</div>
			</TotalPayableWrapper>
		</Fragment>
	);
};

export default BookingPriceBreakup;
