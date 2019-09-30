import React from 'react';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
/* Utils */
import Gen from 'Utils/gen';
import {
	getBreakup,
	getCouponCashbackAmount,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import PromoUtils from 'Utils/promoUtils';
import { isAffiliate } from 'Utils/conciergeUtils';
import Analytics from 'Utils/analytics';
/* Components */
import LoginWrapper from './loginWrapper';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';
/* Const */
import { strings } from 'Constants/strings';
import LocalStore from 'Utils/localStoreUtils';
import { APPLIED_PROMO_CODE } from 'Constants/constants';

class PromoCode extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		onSetPromoCode: PropTypes.func.isRequired,
		user: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		showPromoInput: false,
		autoApplyAttempted: false,
	};

	componentDidUpdate(prevProps) {
		const { booking, onSetPromoCode, onPromoCodeApply } = this.props;
		const { id } = booking;
		const { autoApplyAttempted } = this.state;
		const breakup = getBreakup(booking);
		if (breakup !== getBreakup(prevProps.booking)) {
			this.sendAnalyticsEvent();
		}
		const appliedCouponCode = LocalStore.read(APPLIED_PROMO_CODE);
		if (
			appliedCouponCode &&
			!autoApplyAttempted &&
			breakup &&
			breakup !== prevProps.booking.get('breakup')
		) {
			this.setState(
				{
					autoApplyAttempted: true,
				},
				() => {
					onSetPromoCode(appliedCouponCode);
					onPromoCodeApply({ id, booking });
					LocalStore.clear(APPLIED_PROMO_CODE);
				},
			);
		}
	}

	onHaveCouponClick = () => {
		this.setState({ showPromoInput: true });
	};

	onPromoCodeApply = () => {
		const { booking, onPromoCodeApply } = this.props;
		onPromoCodeApply({ id: booking.get('id'), booking });
	};

	onPromoBlur = () => {
		const { isApplied, promoCode } = this.props.booking.get('promoObject');
		if (!isApplied && promoCode) {
			this.onPromoCodeApply();
		}
	};

	getPromoMessageArea() {
		const { booking, product } = this.props;
		const isApplied = PromoUtils.getIsApplied(booking);
		const breakup = getBreakup(booking);
		const couponError = getCouponError(breakup);
		const discount = getDiscount(breakup);
		const couponCashback = getCouponCashbackAmount(breakup);
		const currency = product.get('currency');
		const discountAsString = Gen.formatPrice(discount, currency);
		const couponCashbackAsString = Gen.formatPrice(
			couponCashback,
			currency,
		);
		const appliedPromoCode = PromoUtils.getAppliedPromoCode(booking);
		const getSuccessMessage = () => {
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
			return strings.formatString(
				strings.CPPC_DISCOUNT_APPLIED,
				appliedPromoCode,
				discountAsString,
			);
		};

		if (isApplied) {
			return (
				<div className='promo-success'>
					<span className='promo-code-success-message'>
						{getSuccessMessage()}
					</span>
				</div>
			);
		} else if (couponError) {
			return (
				<div className='promo-fail'>
					<span className='promo-code-fail-message'>
						{couponError.getIn(['error', 'message'])}
					</span>
				</div>
			);
		}
		return '';
	}

	sendAnalyticsEvent = () => {
		const { booking, product } = this.props;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const breakup = getBreakup(booking);
		const isApplied = PromoUtils.getIsApplied(booking);
		const couponError = getCouponError(breakup);
		const promoCode = PromoUtils.getPromoCode(booking);
		const discount = getDiscount(breakup);
		const currency = product.get('currency');
		const couponCashback = getCouponCashbackAmount(breakup);
		const discountAsString = Gen.formatPrice(discount, currency);
		const couponCashbackAsString = Gen.formatPrice(
			couponCashback,
			currency,
		);
		const errorMessage =
			couponError && couponError.getIn(['error', 'message']);
		const errorCode = couponError && couponError.getIn(['error', 'code']);
		if (isApplied) {
			// Analytics Desktop/Mobile Events # Coupon Successful
			// Mobile: SVG FLow
			Analytics.trackEvent({
				eventName: 'Coupon Successful',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				couponCode: promoCode,
				couponType: couponCashback ? 'CASHBACK' : 'DISCOUNT',
				couponValue: couponCashback
					? couponCashbackAsString
					: discountAsString,
			});
		} else if (couponError) {
			// Analytics Desktop/Mobile Events # Coupon Failed
			// Mobile: SVG FLow
			Analytics.trackEvent({
				eventName: 'Coupon Failed',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				couponCode: promoCode,
				couponType: couponCashback ? 'CASHBACK' : 'DISCOUNT',
				errorCode,
				errorMessage,
			});
		}
	};

	shouldShowLogin = () => {
		const { booking, cookies } = this.props;
		// Show login if coupon he is applying is login related, is not concierge, and user not logged in.
		if (isAffiliate(cookies)) {
			return false;
		}
		const error = getCouponError(getBreakup(booking));
		if (!error) {
			return false;
		}
		if (!error.get('error') && !error.getIn(['error', 'code'])) {
			return false;
		}
		return error.getIn(['error', 'code']) === 'CAL-0408';
	};

	render() {
		const { booking, user, onPromoCodeInputChange } = this.props;
		const promoCode = PromoUtils.getPromoCode(booking);
		const breakup = getBreakup(booking);
		const discount = getDiscount(breakup);
		const showPromoInput =
			discount || this.state.showPromoInput || promoCode;
		return (
			<div className='promo-code-wrapper'>
				<Conditional if={!showPromoInput}>
					<div
						className='promo-code-header'
						onClick={this.onHaveCouponClick}
					>
						<LSpan>{strings.CPPC_HAVE_COUPON}</LSpan>
					</div>
				</Conditional>
				<div
					className={`promo-code-hidden-wrapper ${
						showPromoInput ? 'shown' : ''
					}`}
				>
					<div className='promo-code-form-row'>
						<div className='promo-code-field-wrapper field-wrapper'>
							<input
								type='text'
								disabled={!showPromoInput}
								placeholder={strings.CPPC_ENTER_PROMO}
								maxLength='15'
								value={promoCode}
								onChange={onPromoCodeInputChange}
								onBlur={this.onPromoBlur}
							/>
						</div>
						<div
							className='promo-code-submit-button hero-button'
							onClick={this.onPromoCodeApply}
						>
							<LSpan>{strings.CPPC_APPLY}</LSpan>
						</div>
					</div>
					{this.getPromoMessageArea()}
				</div>
				{this.shouldShowLogin() ? (
					<div className='promo-code-login-wrapper'>
						<LoginWrapper user={user} />
					</div>
				) : null}
			</div>
		);
	}
}

export default withCookies(PromoCode);
