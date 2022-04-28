import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { notify } from '../common/notify';
import BookingSummarySeatmapCard from './bookingSummarySeatmapCard';
import {
	BOOKING_STATUS,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
} from 'Constants/constants';
import {
	getBreakupObject,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import {
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import Button from '../common/button';
import BookingUserDetails from './customFields';
import { strings } from 'Constants/strings';
import WhyHeadoutStrip from './whyHeadoutStrip';
import { ProductMainCheckout } from '../common/productMainCheckout';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import CheckoutInformationalBanner from '../common/informationalBanner';
import Conditional from 'Components/common/conditional';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';
import colors from 'Static/typography/colors';
import { ApplePaySvg } from 'Assets/svg/payment';

class SeatmapCheckout extends ProductMainCheckout {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func,
		onPeopleChange: PropTypes.func,
		onUserDetailsChange: PropTypes.func,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func,
		onUserNameComplete: PropTypes.func,
		onStageChange: PropTypes.func,
		makeSeatmapBooking: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		cookies: PropTypes.object,
		host: PropTypes.string,
	};

	state = {
		isBookingDetailsError: true,
		isKeyBoardOpen: false,
		initialWidth: window.innerWidth,
		initialHeight: window.innerHeight,
		windowWidth: window.innerWidth,
		windowHeight: window.innerHeight,
		checkoutStarted: false,
		paymentMethod: null,
	};

	componentDidMount() {
		super.componentDidMount();
		const { booking, pricing, onFetchSeatmapBreakup } = this.props;
		const { id } = booking;
		onFetchSeatmapBreakup({ id, booking, pricing });
		window.addEventListener('resize', this.handleResize);
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			booking,
			paymentCard,
			paymentMethodsInfo,
			customPaymentFieldValues,
			pricing,
		} = this.props;
		const {
			windowWidth,
			windowHeight,
			checkoutStarted,
			isBookingDetailsError,
			paymentMethod,
		} = this.state;
		const { booking: prevBooking } = prevProps;
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const {
			paxAvailability,
			paxValidation,
			tour,
		} = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paymentMethodsInfo,
			customPaymentFieldValues,
			isCombo: this.isCombo,
			paxAvailability,
			paxValidation,
			tour,
		});
		if (breakup) {
			if (breakup !== getBreakupObject(prevBooking)) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});
			}
			if (!checkoutStarted) {
				this.setState(
					{ checkoutStarted: true },
					this.sendCheckoutStartedEvent,
				);
			}
		}
		if (isBookingDetailsError === bookingDataValidity.isValid) {
			this.setState({
				isBookingDetailsError: !bookingDataValidity.isValid,
			});
		}
		const bookingStatus = this.getBookingStatus(booking);
		//Re-enable the Book Button if Error Comes
		if (
			bookingStatus === BOOKING_STATUS.ERROR &&
			bookingStatus !== this.getBookingStatus(prevProps.booking)
		) {
			this.setState({
				isBookNowClicked: false,
			});
		}
		this.checkIfKeyboardOpen(
			{ newWidth: windowWidth, newHeight: windowHeight },
			prevState.isKeyBoardOpen,
		);
		const userFieldsValidity = validateUserFieldsInBookingData(
			booking,
			this.isCombo,
		);
		const { id } = booking;
		const cartValue = getRetailPriceInUSD(breakup);
		if (userFieldsValidity.isValid) {
			trackEvent({
				eventName: 'Checkout Customer Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
				'Cart Value': cartValue,
				'Is Primary Guest Only':
					userFieldsValidity.userFieldsSize === 1,
			});
		}
		let paymentDetailsValidity;
		if (paymentMethod === PAYMENT_METHOD.CARD) {
			const cardValidity = validateCardDetailsInBookingData(paymentCard);
			paymentDetailsValidity = cardValidity.isValid;
		} else if (paymentMethod) {
			const customFields = paymentMethodsInfo.find(
				({ paymentMethod: method }) => method === paymentMethod,
			)?.customFields;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity) {
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
			});
		}
	}

	handleResize = () => {
		this.setState({
			windowWidth: window.innerWidth,
			windowHeight: window.innerHeight,
		});
	};

	checkIfKeyboardOpen = (newDimension, prevStateKeyboardOpen) => {
		const { newWidth, newHeight } = newDimension;
		const { initialWidth, initialHeight } = this.state;
		const changeInWidth = ((initialWidth - newWidth) / initialWidth) * 100;
		const changeInHeight =
			((initialHeight - newHeight) / initialHeight) * 100;
		const keyBoardOpenStatus = !!(changeInWidth < 5 && changeInHeight > 20);
		if (prevStateKeyboardOpen !== keyBoardOpenStatus) {
			this.setState({
				isKeyBoardOpen: keyBoardOpenStatus,
			});
		}
	};

	getBookingStatus = booking => booking?.bookingResponse?.status;

	onMakeBooking = paymentMethod => {
		const {
			booking,
			paymentCard,
			onStageChange,
			paymentMethodsInfo,
			customPaymentFieldValues,
		} = this.props;
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const {
			billableCurrency,
			paxAvailability,
			paxValidation,
			tour,
		} = this.getProcessedData();
		const { code } = billableCurrency;
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paymentMethodsInfo,
			customPaymentFieldValues,
			isCombo: this.isCombo,
			paxAvailability,
			paxValidation,
			tour,
		});
		if (bookingDataValidity.isValid) {
			this.sendBookButtonClickedEvent({
				isValid: bookingDataValidity.isValid,
			});
			if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
				this.makeApplePayBooking({
					totalAmount: finalPrice,
					currencyCode: code,
					callback: (onSuccess, onFailure, applePayInfo) =>
						this.makeSeatmapBooking(
							() => {
								onSuccess();
								onStageChange();
							},
							onFailure,
							applePayInfo,
						),
				});
			} else {
				this.makeSeatmapBooking(onStageChange);
			}
		} else {
			// scroll to first error input field
			const firstError = document.querySelectorAll(
				'.input-error, .input-empty',
			);
			if (firstError.length) {
				firstError[0].focus();
				firstError[0].scrollIntoView({
					behavior: 'smooth',
					block: 'center',
					inline: 'nearest',
				});
			} else {
				notify.show(bookingDataValidity.error, 'error', 3000);
			}
		}
	};

	onClickBook = () => {
		const { isBookNowClicked, paymentMethod } = this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
				},
				() => {
					this.onMakeBooking(paymentMethod);
				},
			);
		}
	};

	checkIfAlreadyMadeSuccessfulBooking = () => {
		const { booking } = this.props;
		const bookingStatus = this.getBookingStatus(booking);
		const bookButtonLockStatus = this.getBookButtonLockStatus();
		return (
			bookingStatus === BOOKING_STATUS.SUCCESSFUL && bookButtonLockStatus
		);
	};

	getButtonAction = () => ({
		callToAction: this.state.isBookingDetailsError
			? strings.PROCEED_TO_PAYMENT
			: strings.CPCB_CONFIRM_N_PAY,
		onClickCallback: this.onClickBook,
	});

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	render() {
		const { isKeyBoardOpen, paymentMethod } = this.state;
		const { booking, host, product, onPromoCodeInputChange } = this.props;
		const { pricePayable, profileType } = this.getProcessedData();
		const { onClickCallback } = this.getButtonAction();
		let { callToAction } = this.getButtonAction();
		const { selectedTourId } = booking;
		const bookingStatus = this.getBookingStatus(booking);
		const { cancellationPolicy } = product;
		const selectedTourCancellationPolicy =
			cancellationPolicy && cancellationPolicy?.[`${selectedTourId}`]
				? cancellationPolicy?.[`${selectedTourId}`]
				: null;
		let customButtonStyle = {};
		let buttonSvg;
		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			callToAction = strings.CHECKOUT_PAGE.BOOK_WITH;
			customButtonStyle = {
				backgroundColor: colors.BLACK,
			};
			buttonSvg = (
				<ApplePaySvg
					style={{
						filter: 'invert(1)',
						width: '48px',
						transform: 'translateY(2px)',
					}}
				/>
			);
		}

		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
			>
				<div className='seatmap-checkout-page-container'>
					<CheckoutInformationalBanner
						selectedTourCancellationPolicy={
							selectedTourCancellationPolicy
						}
						booking={booking}
					/>
					<BookingSummarySeatmapCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
					<BookingUserDetails
						isSeatMap={true}
						profileType={profileType}
					/>
					<Conditional if={pricePayable}>
						{this.getPaymentSection()}
					</Conditional>
					<WhyHeadoutStrip placement='bookingFlow' host={host} />
					<div
						className={`checkout-confirm-container ${
							isKeyBoardOpen ? '' : 'fixed'
						}`}
					>
						<Button
							primary
							disabled={bookingStatus === BOOKING_STATUS.PENDING}
							styleClassName='checkout-confirm-button'
							customStyle={customButtonStyle}
							onClick={onClickCallback}
							buttonSvg={buttonSvg}
						>
							{callToAction}
						</Button>
					</div>
				</div>
			</div>
		);
	}
}

export default withCookies(withRouter(SeatmapCheckout));
