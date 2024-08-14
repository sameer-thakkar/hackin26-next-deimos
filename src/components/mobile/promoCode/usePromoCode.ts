import { useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { useBookingContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';

import usePreviousProps from 'Hooks/usePreviousProps';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import {
	getBreakupObject,
	getCouponCashbackAmount,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { read } from 'Utils/localStorageUtils';
import {
	getAppliedPromoCode,
	getHasShownPromoSuccessModal,
	getIsApplied,
	getPromoCode,
} from 'Utils/promoUtils';

import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
import { setHasShownPromoSuccessModal } from 'Actions/booking';

import { strings } from 'Constants/strings';

import { usePromoContext } from '../bookingItineraryCard/hooks/usePromoContext';

export const usePromoCode = ({
	isCombo,
	onPromoCodeApply,
	onPromoCodeInputChange,
}: {
	isCombo: boolean;
	onPromoCodeApply: (arg: any) => void;
	onPromoCodeInputChange: (...arg: any[]) => void;
}) => {
	const { product, booking } = useBookingContext();
	const previousBooking = usePreviousProps(booking);
	const urgencyBannerInfoFromStore = read('@UrgencyBanner') ?? {};
	const dispatch = useDispatch();

	const promoCode = getPromoCode(booking);
	const isApplied = getIsApplied(booking);
	const hasShownPromoSuccessModal = getHasShownPromoSuccessModal(booking);
	const breakup = getBreakupObject(booking);
	const couponError = getCouponError(breakup);
	const isBreakupFetchingInProgress = booking?.fetchingBreakup;
	const appliedPromoCode = getAppliedPromoCode(booking);

	const sendAnalyticsEvent = useCallback(() => {
		const { id } = booking;
		const isApplied = getIsApplied(booking);
		const couponError = getCouponError(breakup);
		const promoCode = getPromoCode(booking);
		const flowType = getAnalyticsFlowType(product);
		const errorMessage = couponError && couponError?.error?.message;
		const errorCode = couponError && couponError?.error?.code;
		if (isApplied) {
			trackEvent({
				eventName: 'Coupon Applied',
				'Tour Group ID': id,
				'Coupon Code': promoCode,
				'Flow Type': flowType,
				'Discount Value': getDiscount(breakup),
			});
		} else if (couponError) {
			trackEvent({
				eventName: 'Coupon Failed',
				'Tour Group ID': id,
				'Coupon Code': promoCode,
				'Flow Type': flowType,
				'Error Code': errorCode,
				'Error Reason': errorMessage,
			});
		}
	}, [booking, breakup, product]);

	const getSuccessMessage = () => {
		const currency = product?.currency;
		const discount = getDiscount(breakup) as number;
		const couponCashback = getCouponCashbackAmount(breakup);
		const discountAsString = formatPrice(discount, currency);
		const couponCashbackAsString = formatPrice(couponCashback, currency);

		if (discount >= 3 && couponCashback > 0) {
			return strings.formatString(
				strings.CPPC_DISCOUNT_CASHBACK_APPLIED,
				appliedPromoCode,
				discountAsString,
				couponCashbackAsString,
			);
		} else if (couponCashback) {
			return strings.formatString(
				strings.CPPC_CASHBACK_APPLIED,
				appliedPromoCode,
				couponCashbackAsString,
			);
		}
		return `${strings.YOU_SAVED} ${discountAsString}`;
	};

	const clearPromoCode = () => {
		onPromoCodeInputChange('');
		onPromoCodeApply({ id: booking?.id, booking });

		if (
			urgencyBannerInfoFromStore?.c &&
			booking.promoObject.appliedPromoCode ===
				urgencyBannerInfoFromStore?.c
		) {
			dispatch(setShouldRemoveUrgencyBanner(true));
			dispatch(setUrgencyBannerCouponApplied(false));
		}
	};

	const setShowPromoSuccessModal = (hasShown: boolean) => {
		setTimeout(() => {
			dispatch(
				setHasShownPromoSuccessModal({ id: booking?.id, hasShown }),
			);
		}, 6000);
	};

	usePromoContext({
		isCombo,
		shouldShowErrorToast:
			urgencyBannerInfoFromStore?.type === 'PROMO_AUTO' &&
			appliedPromoCode === urgencyBannerInfoFromStore?.c,
	});

	useEffect(() => {
		const breakup = getBreakupObject(booking);

		if (breakup !== getBreakupObject(previousBooking)) {
			sendAnalyticsEvent();
		}
	}, [booking, previousBooking, product, sendAnalyticsEvent]);

	return {
		booking,
		promoCode,
		isApplied,
		hasShownPromoSuccessModal,
		couponError,
		isBreakupFetchingInProgress,
		appliedPromoCode,
		clearPromoCode,
		getSuccessMessage,
		setShowPromoSuccessModal,
	};
};
