import React from 'react';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
/* Components */
import LoginModal from 'Components/desktop/infoCaptureModal';
import { strings } from 'Constants/strings';
import EnvUtils from 'Utils/envUtils';
import Button from 'Components/core/common/button';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import TextInput from 'Components/core/common/textInput';
/* Utils*/
import { isAffiliate } from 'Utils/conciergeUtils';
import {
	getBreakup,
	getCouponCashbackAmount,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import PromoUtils from 'Utils/promoUtils';
import Gen from 'Utils/gen';
import Analytics from 'Utils/analytics';
import Conditional from 'Components/core/common/conditional';
import LocalStore from 'Utils/localStoreUtils';
import { APPLIED_PROMO_CODE } from 'Constants/constants';

if (!EnvUtils.isServer()) {
	require('Less/mobile/booking-summary-promo-code.less');
}

class PromoCode extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		onSetPromoCode: PropTypes.func.isRequired,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		showPromoInput: false,
		promoCode: '',
		isAppliedClicked: false,
		showLoginModal: false,
		autoApplyAttempted: false,
	};

	componentWillReceiveProps(nextProps) {
		const { booking } = this.props;
		const { showPromoInput, isAppliedClicked } = this.state;
		const { fetchingBreakup: oldFetchingBreakup } = booking;
		const { fetchingBreakup: newFetchingBreakup } = nextProps.booking;
		const isApplied = PromoUtils.getIsApplied(nextProps.booking);
		if (
			oldFetchingBreakup &&
			!newFetchingBreakup &&
			isApplied &&
			showPromoInput &&
			isAppliedClicked
		) {
			this.setState({
				showPromoInput: false,
				isAppliedClicked: false,
			});
		}
		if (oldFetchingBreakup && !newFetchingBreakup && isAppliedClicked) {
			this.setState({
				showLoginModal: this.shouldShowLogin(nextProps.booking),
				isAppliedClicked: false,
			});
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const { booking, onSetPromoCode, onPromoCodeApply } = this.props;
		const { id } = booking;
		const breakup = getBreakup(booking);
		const { showPromoInput: showPromoInputPrev } = prevState;
		const { showPromoInput, autoApplyAttempted } = this.state;
		if (breakup !== getBreakup(prevProps.booking)) {
			this.sendAnalyticsEvent();
		}
		if (showPromoInput !== showPromoInputPrev && showPromoInput === true) {
			this.tryPromoInputFocus();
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
					this.tryPromoInputFocus();
					onSetPromoCode(appliedCouponCode);
					onPromoCodeApply({ id, booking });
					LocalStore.clear(APPLIED_PROMO_CODE);
				},
			);
		}
	}

	onPromoCodeApply = () => {
		this.setState({
			isAppliedClicked: true,
		});
		const { booking } = this.props;
		this.props.onPromoCodeApply({ id: booking.get('id'), booking });
	};

	onPromoCodeChange = e => {
		this.setState({
			promoCode: e.target.value,
		});
	};

	onTextFieldBlur = e => {
		const { onPromoCodeInputChange } = this.props;
		onPromoCodeInputChange(e);
	};

	getErrorMessage() {
		const { booking } = this.props;
		const breakup = getBreakup(booking);
		const isApplied = PromoUtils.getIsApplied(booking);
		const couponError = getCouponError(breakup);
		return !isApplied && couponError
			? couponError.getIn(['error', 'message'])
			: null;
	}

	showPromoCodeInput = () => {
		this.setState({
			showPromoInput: true,
		});
	};

	shouldShowLogin = booking => {
		const { cookies } = this.props;
		// Show login if coupon he is applyng is login related, is not concierge, and user not logged in.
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

	promoCodeApplied() {
		return (
			<div className='promo-code-applied-wrapper'>
				<div className='promo-edit-wrapper'>
					<div
						className='edit-promo-code'
						onClick={this.showPromoCodeInput}
					>
						Edit Promocode
					</div>
					<div
						className='reset-promo-code'
						onClick={this.resetPromoCode}
					>
						x
					</div>
				</div>
			</div>
		);
	}

	resetPromoCode = () => {
		const { onPromoCodeInputChange } = this.props;
		this.setState({
			promoCode: '',
			showPromoInput: false,
		});
		onPromoCodeInputChange('');
		this.onPromoCodeApply();
	};

	tryPromoInputFocus = () => {
		const promoCodeInput = document.getElementsByClassName(
			'promo-code-input',
		)[0];
		promoCodeInput.focus();
	};

	closeLoginModal = () => {
		this.setState({ showLoginModal: false });
	};

	succeedLoginModal = () => {
		this.setState({ showLoginModal: false, showPromoInput: false });
	};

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
			// Analytics Mobile Events # Coupon Successful : Variant/ SeatMap Flow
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
			// Analytics Mobile Events # Coupon Failed : Variant/SeatMap Flow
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

	render() {
		const { booking, user } = this.props;
		const { showPromoInput, promoCode, showLoginModal } = this.state;
		const isApplied = PromoUtils.getIsApplied(booking);
		const promoCodeApplied =
			!showPromoInput && isApplied ? this.promoCodeApplied() : null;
		return (
			<div className='booking-summary-promo-code-wrapper'>
				<Conditional if={!(showPromoInput || isApplied)}>
					<div
						className='promo-code-call'
						onClick={this.showPromoCodeInput}
					>
						<LSpan className='promo-code-text'>
							{strings.CPPC_HAVE_COUPON}
						</LSpan>
					</div>
				</Conditional>
				<div className='promo-code-inner-wrapper'>
					<div
						className={`promo-code-form-row ${
							showPromoInput ? 'shown' : ''
						}`}
					>
						<div className='promo-code-field-wrapper field-wrapper'>
							<TextInput
								className='promo-code-input'
								label='Enter Promo Code'
								maxLength='15'
								value={promoCode}
								required={false}
								onChange={this.onPromoCodeChange}
								onBlur={this.onTextFieldBlur}
								errorMessage={this.getErrorMessage()}
							/>
						</div>
						<Button
							primary={false}
							onClick={this.onPromoCodeApply}
							borderButton={true}
							styleClassName='promo-code-apply-button'
						>
							Apply
						</Button>
					</div>
					{promoCodeApplied}
				</div>
				<div className='fb-login-modal-wrapper'>
					<LoginModal
						isOpen={showLoginModal}
						title='Uh oh!'
						description='You need to be logged in to use this coupon. Tap below to get started.'
						succeededTitle='Done!'
						succeededDescription='You have successfully logged in.'
						showEnterEmailField={false}
						showLoginButtons={true}
						onClose={this.closeLoginModal}
						onSkip={this.closeLoginModal}
						imageUrl={null}
						onCapture={this.succeedLoginModal}
						user={user}
					/>
				</div>
			</div>
		);
	}
}

export default withCookies(PromoCode);
