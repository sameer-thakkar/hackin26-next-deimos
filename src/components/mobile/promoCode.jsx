import React from 'react';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import LoginModal from '../common/infoCaptureModal';
import { strings } from 'Constants/strings';
import Button from '../common/button';
import LSpan from '../common/localizedTags/localizedSpan';
import TextInput from '../common/textInput';
import { isAffiliate } from 'Utils/conciergeUtils';
import {
	getBreakupObject,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import { getIsApplied, getPromoCode } from 'Utils/promoUtils';
import { trackEvent } from 'Utils/analytics';
import Conditional from '../common/conditional';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { TYPE_LABELS } from 'Constants/constants';

class PromoCode extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		pricing: PropTypes.object,
		user: PropTypes.object,
		onSetPromoCode: PropTypes.func.isRequired,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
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
		const isApplied = getIsApplied(nextProps.booking);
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
		const { id, autoAppliedCoupon } = booking;
		const breakup = getBreakupObject(booking);
		const { showPromoInput: showPromoInputPrev } = prevState;
		const { showPromoInput, autoApplyAttempted } = this.state;
		if (breakup !== getBreakupObject(prevProps.booking)) {
			this.sendAnalyticsEvent();
		}
		if (showPromoInput !== showPromoInputPrev && showPromoInput === true) {
			this.tryPromoInputFocus();
		}
		if (
			autoAppliedCoupon &&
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
					onSetPromoCode(autoAppliedCoupon);
					onPromoCodeApply({ id, booking });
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
		const breakup = getBreakupObject(booking);
		const isApplied = getIsApplied(booking);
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
		const error = getCouponError(getBreakupObject(booking));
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
		const { booking, pricing } = this.props;
		const { id } = booking;
		const breakup = getBreakupObject(booking);
		const isApplied = getIsApplied(booking);
		const couponError = getCouponError(breakup);
		const promoCode = getPromoCode(booking);
		const flowType = getAnalyticsFlowType(pricing);
		const errorMessage =
			couponError && couponError.getIn(['error', 'message']);
		const errorCode = couponError && couponError.getIn(['error', 'code']);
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
	};

	render() {
		const { booking, user } = this.props;
		const { showPromoInput, promoCode, showLoginModal } = this.state;
		const isApplied = getIsApplied(booking);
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
								label={strings.CPPC_ENTER_PROMO}
								typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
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
							typeSetLabel={TYPE_LABELS.BUTTON_MEDIUM}
						>
							{strings.CPPC_APPLY}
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
