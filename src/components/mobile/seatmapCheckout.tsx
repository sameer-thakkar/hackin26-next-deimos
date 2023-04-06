import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import BookingUserDetails from 'Containers/mobile/customFields';

import ApplePayButton from 'Components/common/applePayButton';
import Conditional from 'Components/common/conditional';
import GooglePayButton from 'Components/common/googlePayButton';
import PayPalButton from 'Components/common/payPalButton';
import RenderOneOf from 'Components/common/renderOneOf';

import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
} from 'Utils/bookingFlowUtils';
import {
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import {
	getBreakupObject,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
	PAYMENT_METHOD,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import Button from '../common/button';
import CheckoutInformationalBanner from '../common/informationalBanner';
import { notify } from '../common/notify';
import { ProductMainCheckout } from '../common/productMainCheckout';

import BookingSummarySeatmapCard from './bookingSummarySeatmapCard';
import WhyHeadoutStrip from './whyHeadoutStrip';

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

	// @ts-expect-error TS(2416): Property 'state' in type 'SeatmapCheckout' is not ... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
			onFetchCheckoutMetadata,
		} = this.props;
		const { id } = booking;
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchSeatmapBreakup({ id, booking, pricing });
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		window.addEventListener('resize', this.handleResize);
	}

	componentDidUpdate(prevProps: any, prevState: any) {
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
			isCombo: (this as any).isCombo,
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
			(this as any).isCombo,
		);
		const { id } = booking;
		const cartValue = getRetailPriceInUSD(breakup);
		if (userFieldsValidity.isValid) {
			trackEvent({
				eventName: 'Checkout Customer All Details Added',
				'Tour Group ID': id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			const customFields = paymentMethodsInfo.find(
				({ paymentMethod: method }) => method === paymentMethod,
			)?.customFields;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }: any) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity) {
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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

	checkIfKeyboardOpen = (newDimension: any, prevStateKeyboardOpen: any) => {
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

	getBookingStatus = (booking: any) => booking?.bookingResponse?.status;

	onMakeBooking = (paymentMethod: any) => {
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
			isCombo: (this as any).isCombo,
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
					callback: (
						onSuccess: any,
						onFailure: any,
						applePayInfo: any,
					) =>
						this.makeSeatmapBooking(
							() => {
								onSuccess();
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
					callback: (onSuccess: any, onFailure: any, gPayInfo: any) =>
						this.makeSeatmapBooking(
							() => {
								onSuccess();
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								onStageChange();
							},
							onFailure,
							gPayInfo,
						),
				});
			} else {
				// @ts-expect-error TS(2554): Expected 3 arguments, but got 1.
				this.makeSeatmapBooking(onStageChange);
			}
		} else {
			// scroll to first error input field
			const firstError = document.querySelectorAll(
				'.input-error, .input-empty',
			);
			if (firstError.length) {
				(firstError[0] as any).focus();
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
		// @ts-expect-error TS(2339): Property 'isBookNowClicked' does not exist on type... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			lang,
			booking,
			host,
			onPromoCodeInputChange,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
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
						// @ts-expect-error TS(2322): Type '{ cancellationPolicy: any; ticketValidity: a... Remove this comment to see the full error message
						cancellationPolicy={cancellationPolicy}
						ticketValidity={ticketValidity}
						booking={booking}
					/>
					<BookingSummarySeatmapCard
						// @ts-expect-error TS(2769): No overload matches this call.
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
					<BookingUserDetails
						// @ts-expect-error TS(2322): Type '{ isSeatMap: boolean; profileType: any; }' i... Remove this comment to see the full error message
						isSeatMap={true}
						profileType={profileType}
					/>

					<Conditional if={pricePayable}>
						{this.getPaymentSection()}
					</Conditional>
					{/* @ts-expect-error TS(2322): Type '{ placement: string; host: string | undefine... Remove this comment to see the full error message */}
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

// @ts-expect-error TS(2345): Argument of type 'typeof SeatmapCheckout' is not a... Remove this comment to see the full error message
export default withCookies(withRouter(SeatmapCheckout));
