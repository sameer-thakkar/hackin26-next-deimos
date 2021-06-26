import React from 'react';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { formatPrice } from 'Utils/gen';
import {
	getBreakupObject,
	getCouponCashbackAmount,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import {
	getAppliedPromoCode,
	getIsApplied,
	getPromoCode,
} from 'Utils/promoUtils';
import { isAffiliate } from 'Utils/conciergeUtils';
import { trackEvent } from 'Utils/analytics';
import { strings } from 'Constants/strings';
import {
	Button,
	Container,
	ContainerItem,
	Image,
	Input,
	TextBlock as Text,
} from '@headout/aer';
import Close from 'Static/svg/desktop/close.svg';
import LoginWrapper from '../common/loginWrapper';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { PromoSvg } from 'Assets/svg/desktop/checkoutPage';
import { TYPE_LABELS } from 'Constants/constants';

class PromoCode extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		onSetPromoCode: PropTypes.func.isRequired,
		user: PropTypes.object,
		cookies: PropTypes.object.isRequired,
	};

	state = { showPromoInput: false, autoApplyAttempted: false };

	componentDidUpdate(prevProps) {
		const { booking, onSetPromoCode, onPromoCodeApply } = this.props;
		const { id, autoAppliedCoupon } = booking;
		const { autoApplyAttempted } = this.state;
		const breakup = getBreakupObject(booking);
		if (breakup !== getBreakupObject(prevProps.booking)) {
			this.sendAnalyticsEvent();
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
					onSetPromoCode(autoAppliedCoupon);
					onPromoCodeApply({ id, booking });
				},
			);
		}
	}

	onPromoCodeApply = () => {
		const { booking, onPromoCodeApply } = this.props;
		onPromoCodeApply({ id: booking.get('id'), booking });
	};

	getPromoMessageArea() {
		const { booking, product } = this.props;
		const isApplied = getIsApplied(booking);
		const breakup = getBreakupObject(booking);
		const couponError = getCouponError(breakup);
		const discount = getDiscount(breakup);
		const couponCashback = getCouponCashbackAmount(breakup);
		const currency = product.get('currency');
		const discountAsString = formatPrice(discount, currency);
		const couponCashbackAsString = formatPrice(couponCashback, currency);
		const appliedPromoCode = getAppliedPromoCode(booking);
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
				<Container tailwind='mt-1'>
					<ContainerItem>
						<Image
							src='https://cdn-s3.headout.com/assets/gif/cashback.gif'
							height={3}
							width={3}
						/>
					</ContainerItem>
					<ContainerItem tailwind='items-center'>
						<Text
							size='1.5'
							tailwind='ml-1 w-full'
							style={{ minHeight: 16 }}
						>
							{getSuccessMessage()}
						</Text>
					</ContainerItem>
				</Container>
			);
		} else if (couponError) {
			return (
				<Text
					size='1.5'
					color='rhapsody'
					tailwind='mt-1 w-full'
					style={{ minHeight: 16 }}
				>
					{couponError.getIn(['error', 'message'])}
				</Text>
			);
		}
		return null;
	}

	clearPromoCode = () => {
		const {
			booking,
			onPromoCodeApply,
			onPromoCodeInputChange,
		} = this.props;
		onPromoCodeInputChange('');
		onPromoCodeApply({ id: booking.get('id'), booking });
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

	shouldShowLogin = () => {
		const { booking, cookies } = this.props;
		// Show login if coupon he is applying is login related, is not concierge, and user not logged in.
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

	showPromoInputBox = () => {
		const { booking, onPromoCodeInputChange } = this.props;
		const promoCode = getPromoCode(booking);
		const isApplied = getIsApplied(booking);
		const breakup = getBreakupObject(booking);
		const couponError = getCouponError(breakup);
		return (
			<Container direction='row' type='flex' tailwind='mt-3'>
				<ContainerItem width='full'>
					<Container tailwind='w-full'>
						<ContainerItem style={{ width: '36%' }}>
							<Input
								size='full'
								value={promoCode}
								placeholder={strings.CPPC_ENTER_PROMO}
								typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
								handleChange={onPromoCodeInputChange}
								maxLength='15'
								handleReturnFun={this.onPromoCodeApply}
								id='promo-code-input'
								icon={isApplied ? Close : null}
								onIconClick={this.clearPromoCode}
								tailwind={
									couponError ? 'border-rhapsody h-full ' : ''
								}
								disabled={isApplied}
							/>
						</ContainerItem>

						<ContainerItem tailwind={'ml-2 pr-1.5'}>
							<Button
								bgcolor={isApplied ? 'daddy-grey' : 'teal'}
								handleClick={this.onPromoCodeApply}
								width='full'
								id='apply-promo'
							>
								<Text
									color='white'
									className='block'
									typeSetLabel={TYPE_LABELS.BUTTON_MEDIUM}
								>
									{strings.CPPC_APPLY}
								</Text>
							</Button>
						</ContainerItem>
					</Container>
				</ContainerItem>
			</Container>
		);
	};

	showPromoInputText = () => (
		<Container tailwind='mt-2' align='center'>
			<div
				onClick={this.showPromoCode}
				style={{ cursor: 'pointer', display: 'flex' }}
			>
				<ContainerItem style={{ marginTop: 3 }}>
					<PromoSvg className='w-2 h-2 mb-.25' />
				</ContainerItem>
				<ContainerItem tailwind='ml-1'>
					<Text
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						color='teal'
					>
						{strings.CPPC_HAVE_COUPON}
					</Text>
				</ContainerItem>
			</div>
		</Container>
	);

	showPromoCode = () => {
		this.setState({ showPromoInput: true });
	};

	showErrorWithLogin = () => {
		const { booking } = this.props;
		const breakup = getBreakupObject(booking);
		const couponError = getCouponError(breakup);
		const { user } = this.props;

		const loginPromptSection = <LoginWrapper user={user} />;

		const cashBackHTML = (
			<Text
				size='1.5'
				color='rhapsody'
				tailwind='mt-1 w-full'
				style={{ minHeight: 16 }}
			>
				{couponError.getIn(['error', 'message'])}
			</Text>
		);

		return (
			<BreakupItemTooltip
				text={cashBackHTML}
				tooltipHTML={loginPromptSection}
				disableToolTipIcon={false}
				tooltipType='cashback'
			/>
		);
	};

	render() {
		const { booking } = this.props;
		const promoCode = getPromoCode(booking);
		const breakup = getBreakupObject(booking);
		const discount = getDiscount(breakup);
		const showPromoInputBox =
			discount || this.state.showPromoInput || promoCode;
		const couponError = getCouponError(breakup);
		const isLoginRequired = couponError
			? couponError.getIn(['error', 'message']).indexOf('Sign in') > -1
			: false;

		return (
			<div className='promo-code-container'>
				{this.showPromoInputText()}
				{showPromoInputBox ? this.showPromoInputBox() : null}
				{isLoginRequired
					? this.showErrorWithLogin()
					: this.getPromoMessageArea()}
			</div>
		);
	}
}

export default withCookies(PromoCode);
