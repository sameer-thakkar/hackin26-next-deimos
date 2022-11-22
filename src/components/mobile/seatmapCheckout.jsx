import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import styled from 'styled-components';
import { notify } from '../common/notify';
import BookingSummarySeatmapCard from './bookingSummarySeatmapCard';
import {
	BOOKING_STATUS,
	PAYMENT_METHOD,
	EXPRESS_CHECKOUT_OPTIONS,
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
import BookingUserDetails from 'Containers/mobile/customFields';
import { strings } from 'Constants/strings';
import WhyHeadoutStrip from './whyHeadoutStrip';
import { ProductMainCheckout } from '../common/productMainCheckout';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import CheckoutInformationalBanner from '../common/informationalBanner';
import Conditional from 'Components/common/conditional';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';
import GooglePayButton from 'Components/common/googlePayButton';
import ApplePayButton from 'Components/common/applePayButton';
import RenderOneOf from 'Components/common/renderOneOf';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import PayPalButton from 'Components/common/payPalButton';

const ButtonContainer = styled.div`
	display: flex;
	width: 100%;
	bottom: 0;
	background: #fff;
	z-index: 999;
	padding: 1.2rem 2.4rem;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
`;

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
		const {
			booking,
			pricing,
			onFetchSeatmapBreakup,
			onFetchCheckoutMetadata,
		} = this.props;
		const { id } = booking;
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchSeatmapBreakup({ id, booking, pricing });
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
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
		const {
			booking: prevBooking,
			paymentMethodsInfo: prevPaymentMethodsInfo,
		} = prevProps;
		if (
			paymentMethodsInfo &&
			prevPaymentMethodsInfo?.length !== paymentMethodsInfo?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				paymentMethodsInfo[0]?.paymentMethod,
			)
		) {
			this.setState({
				paymentMethod: paymentMethodsInfo[0]?.paymentMethod,
			});
		}
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const { paxAvailability, paxValidation, tour } =
			this.getProcessedData();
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
					name: ANALYTICS_PROPERTIES.CART_VALUE,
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
				eventName: 'Checkout Customer All Details Added',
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
			billablePrice,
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
		if (!paymentMethod && finalPrice > 0) {
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			return;
		}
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
			} else if (paymentMethod === PAYMENT_METHOD.GOOGLE_PAY) {
				this.makeGooglePayBooking({
					totalAmount: billablePrice,
					currencyCode: code,
					callback: (onSuccess, onFailure, gPayInfo) =>
						this.makeSeatmapBooking(
							() => {
								onSuccess();
								onStageChange();
							},
							onFailure,
							gPayInfo,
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
		const {
			lang,
			booking,
			host,
			onPromoCodeInputChange,
			checkoutMetadata,
		} = this.props;
		const { pricePayable, profileType } = this.getProcessedData();
		const { onClickCallback } = this.getButtonAction();
		let { callToAction } = this.getButtonAction();
		const { selectedTourId } = booking;
		const bookingStatus = this.getBookingStatus(booking);
		const isApplePaySelected = paymentMethod === PAYMENT_METHOD.APPLE_PAY;
		const isPayPalSelected = paymentMethod === PAYMENT_METHOD.PAYPAL;
		const isGooglePaySelected = paymentMethod === PAYMENT_METHOD.GOOGLE_PAY;
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});

		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
			>
				<div className='seatmap-checkout-page-container'>
					<CheckoutInformationalBanner
						cancellationPolicy={cancellationPolicy}
						ticketValidity={ticketValidity}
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
					<ButtonContainer
						className={`checkout-confirm-container ${
							isKeyBoardOpen ? '' : 'fixed'
						}`}
					>
						<RenderOneOf
							positionalConditions={[
								isApplePaySelected,
								isPayPalSelected,
								isGooglePaySelected,
								true,
							]}
						>
							<ApplePayButton
								lang={lang}
								onClick={onClickCallback}
							/>
							<PayPalButton
								onClick={onClickCallback}
								lang={lang}
							/>
							<GooglePayButton
								onClick={onClickCallback}
								lang={lang}
							/>
							<Button
								primary
								disabled={
									bookingStatus === BOOKING_STATUS.PENDING
								}
								styleClassName='checkout-confirm-button'
								onClick={onClickCallback}
							>
								{callToAction}
							</Button>
						</RenderOneOf>
					</ButtonContainer>
				</div>
			</div>
		);
	}
}

export default withCookies(withRouter(SeatmapCheckout));
