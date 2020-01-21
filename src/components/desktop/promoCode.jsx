import React from 'react';
import PropTypes from 'prop-types';
import { withCookies, Cookies } from 'react-cookie';
import Gen from 'Utils/gen';
import {
	getBreakup,
	getCouponCashbackAmount,
	getDiscount,
	getCouponError,
} from 'Utils/breakupUtils';
import PromoUtils from 'Utils/promoUtils';
import { isAffiliate } from 'Utils/conciergeUtils';
import Analytics from 'Utils/analytics';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	TextBlock as Text,
	Button,
	Input,
	Image,
} from '@headout/aer';
import checkoutSvg from '../../../static/svg/desktop/checkout-page.svg';
import close from '../../../static/svg/desktop/close.svg';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import EmbedSVG from '../core/common/embedSVG';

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

	state = { showPromoInput: false, autoApplyAttempted: false };

	componentDidUpdate(prevProps) {
		const { booking, onSetPromoCode, onPromoCodeApply } = this.props;
		const { id, autoAppliedCoupon } = booking;
		const { autoApplyAttempted } = this.state;
		const breakup = getBreakup(booking);
		if (breakup !== getBreakup(prevProps.booking)) {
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
		return <div style={{ height: 25 }} />;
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

	showPromoInputBox = () => {
		const { booking, onPromoCodeInputChange } = this.props;
		const promoCode = PromoUtils.getPromoCode(booking);
		const isApplied = PromoUtils.getIsApplied(booking);
		const breakup = getBreakup(booking);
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
								handleChange={onPromoCodeInputChange}
								maxLength='15'
								handleReturnFun={this.onPromoCodeApply}
								id='promo-code-input'
								icon={isApplied ? close : null}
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
									weight='bold'
									tailwind='leading-none'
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
					<EmbedSVG
						path={checkoutSvg}
						symbolID={'promo'}
						className='checkout-screen-icon'
					/>
				</ContainerItem>
				<ContainerItem tailwind='ml-1'>
					<Text size='2' color='teal'>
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
		const breakup = getBreakup(booking);
		const couponError = getCouponError(breakup);
		const { user } = this.props;

		const loginPromptSection = (
			<React.Fragment>
				<LoginWrapper user={user} />
			</React.Fragment>
		);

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
			/>
		);
	};

	render() {
		const { booking } = this.props;
		const promoCode = PromoUtils.getPromoCode(booking);
		const breakup = getBreakup(booking);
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
