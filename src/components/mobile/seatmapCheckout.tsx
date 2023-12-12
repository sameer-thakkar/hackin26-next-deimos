import React, { LegacyRef, MutableRefObject } from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { Button, getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import BookingUserDetails from 'Containers/mobile/customFields';

import ApplePayButton from 'Components/common/applePayButton';
import Conditional from 'Components/common/conditional';
import GooglePayButton from 'Components/common/googlePayButton';
import PageLoader from 'Components/common/pageLoader';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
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
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
	PAYMENT_METHOD,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import CheckoutInformationalBanner from '../common/informationalBanner';
import { notify } from '../common/notify';
import { ProductMainCheckout } from '../common/productMainCheckout';

import NewBookingItineraryCard from './bookingItineraryCard/bookingItineraryCard';
import { TotalPayable } from './bookingItineraryCard/components/totalPayable';
import BookingSummarySeatmapCard from './bookingSummarySeatmapCard';
import WhyHeadoutStrip from './whyHeadoutStrip';

const ButtonContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	bottom: 0;
	background: #fff;
	z-index: 999;
	padding: 1.2rem 2.4rem;
	box-shadow: 0px -4px 12px 0px rgba(0, 0, 0, 0.08);
	gap: 1.6rem;

	.checkout-confirm-button {
		width: 100%;
		border-radius: 0.8rem;
		height: initial;
		padding: 1.1rem 0 1.3rem;

		.btn-text-wrapper {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
		}
	}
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
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		cookies: PropTypes.object,
		host: PropTypes.string,
	};

	state: any = {
		isKeyBoardOpen: false,
		initialWidth: window.innerWidth,
		initialHeight: window.innerHeight,
		windowWidth: window.innerWidth,
		windowHeight: window.innerHeight,
		checkoutStarted: false,
		paymentMethod: null,
		showLoader: false,
		isBookNowClicked: false,
		userSubscribed: true,
		confirmEmailFieldMatching: true,
		invalidEmailCharacterErrorMessage: null,
	};

	bookingContainerRef: LegacyRef<HTMLDivElement> = React.createRef();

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

		onFetchSeatmapBreakup?.({ id, booking, pricing });
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		window.addEventListener('resize', this.handleResize);
	}

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			booking,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			product,
			hsid,
		} = this.props as any;
		const { windowWidth, windowHeight, checkoutStarted, paymentMethod } =
			this.state;
		const {
			booking: prevBooking,
			supportedPaymentMethods: prevSupportedPaymentMethods,
		} = prevProps;
		if (
			supportedPaymentMethods &&
			prevSupportedPaymentMethods?.length !==
				supportedPaymentMethods?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]?.paymentMethod,
			)
		) {
			this.setState({
				paymentMethod: supportedPaymentMethods[0]?.paymentMethod,
			});
		}
		const breakup = getBreakupObject(booking);

		if (breakup) {
			if (breakup !== getBreakupObject(prevBooking)) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});
			}
			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					getABTestingVariantBySandboxId(
						EXPERIMENT_NAMES.ITINERARY_CARD_REDESIGN,
						hsid,
						true,
					);
					this.sendCheckoutStartedEvent();
				});
			}
		}

		const bookingStatus = this.getBookingStatus(booking);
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
				'Flow Type': getAnalyticsFlowType(product),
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
			const customFields = supportedPaymentMethods?.find(
				({ paymentMethod: method }: any) => method === paymentMethod,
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
				'Flow Type': getAnalyticsFlowType(product),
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
			supportedPaymentMethods,
			customPaymentFieldValues,
		} = this.props;
		const { confirmEmailFieldMatching, invalidEmailCharacterErrorMessage } =
			this.state;

		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);

		const { paxAvailability, paxValidation, tour } =
			this.getProcessedData();

		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo: (this as any).isCombo,
			paxAvailability,
			paxValidation,
			tour,
			confirmEmailFieldMatching,
			invalidEmailCharacterErrorMessage,
		});

		if (!paymentMethod && finalPrice > 0) {
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			scrollToPaymentMethodsContainer({ isMobile: true });
			return;
		}
		if (bookingDataValidity.isValid) {
			this.sendBookButtonClickedEvent({
				isValid: bookingDataValidity.isValid,
			});
			this.initiateBooking();
		} else {
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: true }), 100);
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	onClickBook = () => {
		const { isBookNowClicked, paymentMethod } = this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
					forceValidate: true,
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
		callToAction: strings.CPCB_CONFIRM_N_PAY,
		onClickCallback: this.onClickBook,
	});

	setVerifyEmailFieldMatchingStatus = (isMatching = true) => {
		this.setState({
			confirmEmailFieldMatching: isMatching,
		});
	};

	setInvalidEmailCharacterErrorMessage = (error = null) => {
		this.setState({
			invalidEmailCharacterErrorMessage: error,
		});
	};

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	render() {
		const { forceValidate, isKeyBoardOpen, paymentMethod, showLoader } =
			this.state;
		const {
			lang,
			booking,
			host,
			onPromoCodeInputChange,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			setPaymentError,
			//@ts-ignore
			hsid,
			location,
		} = this.props;
		const { pricePayable, profileType, pricePayableAsString } =
			this.getProcessedData();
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

		const itineraryCardRedesignExperiment = getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.ITINERARY_CARD_REDESIGN,
			hsid,
			true,
		);

		if (showLoader) {
			return <PageLoader />;
		}

		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
				ref={this.bookingContainerRef}
			>
				<div className='seatmap-checkout-page-container'>
					<CheckoutInformationalBanner
						// @ts-expect-error TS(2322): Type '{ cancellationPolicy: any; ticketValidity: a... Remove this comment to see the full error message
						cancellationPolicy={cancellationPolicy}
						ticketValidity={ticketValidity}
						booking={booking}
					/>
					<RenderOneOf
						positionalConditions={[
							itineraryCardRedesignExperiment ===
								VARIANTS.SHOW_NEW_ITINERARY_CARD_DESIGN,
							itineraryCardRedesignExperiment !==
								VARIANTS.SHOW_NEW_ITINERARY_CARD_DESIGN,
						]}
						noDefault
					>
						<NewBookingItineraryCard
							onPromoCodeApply={this.handlePromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
							isCombo={false}
							showTimerStrip={false}
							containerRef={
								this
									.bookingContainerRef as MutableRefObject<HTMLDivElement | null>
							}
						/>
						<BookingSummarySeatmapCard
							// @ts-expect-error TS(2769): No overload matches this call.
							onPromoCodeApply={this.handlePromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
						/>
					</RenderOneOf>
					<Conditional if={!isApplePaySelected}>
						<PaymentFailureModal
							booking={booking}
							bookingStatus={bookingStatus}
							setPaymentError={setPaymentError}
							location={location}
							isMobile
						/>
					</Conditional>

					<BookingUserDetails
						// @ts-expect-error TS(2322): Type '{ isSeatMap: boolean; profileType: any; }' i... Remove this comment to see the full error message
						profileType={profileType}
						forceValidate={forceValidate}
						addBottomSpacing={!pricePayable}
						setVerifyEmailFieldMatchingStatus={
							this.setVerifyEmailFieldMatchingStatus
						}
						setInvalidEmailCharacterErrorMessage={
							this.setInvalidEmailCharacterErrorMessage
						}
					/>

					<Conditional if={pricePayable}>
						{this.getPaymentSection(true)}
					</Conditional>
					<WhyHeadoutStrip
						// @ts-expect-error TS(2322): Type '{ placement: string; host: string | undefine... Remove this comment to see the full error message
						placement='bookingFlow'
						host={host}
						className={!pricePayable ? '-mt-3' : ''}
					/>
					<ButtonContainer
						className={`checkout-confirm-container ${
							isKeyBoardOpen ? '' : 'fixed'
						}`}
					>
						<Conditional
							if={
								itineraryCardRedesignExperiment ===
								VARIANTS.SHOW_NEW_ITINERARY_CARD_DESIGN
							}
						>
							<TotalPayable
								priceAsString={pricePayableAsString}
							/>
						</Conditional>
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
								size='large'
								color='purps'
								variant='primary'
								height='5rem'
								text={callToAction}
								onClick={onClickCallback}
								disabled={
									bookingStatus === BOOKING_STATUS.PENDING
								}
							/>
						</RenderOneOf>
					</ButtonContainer>
				</div>
			</div>
		);
	}
}

// @ts-expect-error TS(2345): Argument of type 'typeof SeatmapCheckout' is not a... Remove this comment to see the full error message
export default withCookies(withRouter(SeatmapCheckout));
