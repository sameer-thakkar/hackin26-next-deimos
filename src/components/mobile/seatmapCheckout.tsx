import type { Ref } from 'react';
import { createRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import type { TSavedCardDetails } from 'src/types/pricing';

import withCookies from 'HOC/withCookies';

import BookingUserDetails from 'Containers/mobile/customFields';

import { isAffirmPaymentSelectedAndIneligibleFn } from 'Components/common/affirmPromotionalMessages';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { FlexibleCancellationToggle } from 'Components/common/flexibleCancellation/flexibleCancellationToggle';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';

import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
} from 'Utils/bookingFlowUtils';
import { getVendorIdsForTours } from 'Utils/bookingUtils';
import {
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import { getPricePayable, getRetailPriceInUSD } from 'Utils/breakupUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import {
	checkWhichPaymentMethod,
	getPaymentMethodInfo,
	hasRedirectedFromPaymentFlow,
} from 'Utils/paymentUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import {
	validateCardDetailsInBookingData,
	validateRequiredCvvForSavedCard,
} from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import CheckoutInformationalBanner from '../common/informationalBanner';
import { notify } from '../common/notify';
import { ProductMainCheckout } from '../common/productMainCheckout';

import { CheckoutFootnote } from './checkoutFootnote';
import { BookingItineraryCard as NewBookingItineraryCard } from './compactBookingItineraryCard';
import { PromoCode } from './promoCode';

const VendorDetailSwipeSheet = dynamic(() =>
	import(
		/* webpackChunkName: 'VendorDetail' */
		'Components/mobile/compactBookingItineraryCard/components/swipesheet/vendorDetail'
	).then(module => module.VendorDetailSwipeSheet),
);

class SeatmapCheckout extends ProductMainCheckout {
	state: any = {
		isKeyBoardOpen: false,
		initialWidth: 0,
		initialHeight: 0,
		windowWidth: 0,
		windowHeight: 0,
		checkoutStarted: false,
		paymentMethod: null,
		showLoader: false,
		isBookNowClicked: false,
		userSubscribed: true,
		savedCardDetails: {
			savedCardId: undefined,
			tokenizedCvv: '',
			isCvvRequired: false,
			cardScheme: '',
			cardBin: '',
		},
		isVendorSwipeSheetOpen: false,
		hasSentCheckoutStartedForSavedCards: false,
	};

	bookingContainerRef: Ref<HTMLDivElement> = createRef();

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

		if (typeof window !== 'undefined') {
			this.setState({
				initialWidth: window.innerWidth,
				initialHeight: window.innerHeight,
				windowWidth: window.innerWidth,
				windowHeight: window.innerHeight,
			});
		}

		onFetchSeatmapBreakup?.({ id, booking, pricing });
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		window.addEventListener('resize', this.handleResize);
	}

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			booking,
			breakup,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			product,
			savedCards,
			user,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props as any;
		const {
			windowWidth,
			windowHeight,
			checkoutStarted,
			paymentMethod,
			savedCardDetails,
		} = this.state;
		const { supportedPaymentMethods: prevSupportedPaymentMethods } =
			prevProps;

		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: paymentMethod ?? null,
		});

		const isSavedCardPresent =
			savedCards?.length &&
			!!supportedPaymentMethods?.some(
				(method: any) =>
					method.paymentMethod === PAYMENT_METHOD.CARD &&
					method?.metadata?.saveCardEnabled,
			) &&
			!!user;

		if (
			supportedPaymentMethods &&
			prevSupportedPaymentMethods?.length !==
				supportedPaymentMethods?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]?.paymentMethod,
			) &&
			!isSavedCardPresent
		) {
			this.setState({
				paymentMethod: supportedPaymentMethods[0]?.paymentMethod,
			});
		}

		if (breakup) {
			if (breakup !== prevProps.breakup) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});
			}
			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					const shouldTrackCheckoutStartedEvent =
						!hasRedirectedFromPaymentFlow(location);

					if (shouldTrackCheckoutStartedEvent) {
						this.sendCheckoutStartedEvent();
					}
				});
			}
		}

		if (
			savedCards !== prevProps.savedCards &&
			isSavedCardPresent &&
			!this.state.hasSentCheckoutStartedForSavedCards
		) {
			this.setState({ hasSentCheckoutStartedForSavedCards: true }, () => {
				this.sendCheckoutStartedEvent();
			});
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

		// Skip card validation if using a saved card since those details are already validated
		if (
			paymentMethod === PAYMENT_METHOD.CARD &&
			!savedCardDetails.savedCardId
		) {
			const cardValidity = validateCardDetailsInBookingData({
				cardDetails: paymentCard,
				isCheckoutFlowSDKEnabledForCard,
			});
			paymentDetailsValidity = cardValidity.isValid;
		} else if (
			paymentMethod === PAYMENT_METHOD.CARD &&
			savedCardDetails.savedCardId &&
			savedCardDetails.isCvvRequired
		) {
			// For saved cards that require CVV, validate the tokenized CVV value
			const cvvValidity = validateRequiredCvvForSavedCard(
				savedCardDetails.tokenizedCvv,
				savedCardDetails.cardScheme,
			);
			paymentDetailsValidity = cvvValidity.isValid;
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
			const isPaymentMethod = checkWhichPaymentMethod(paymentMethod);
			const isParticularPaymentMethod =
				isPaymentMethod.isCard || isPaymentMethod.isFpx;

			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Payment Type': savedCardDetails?.savedCardId
					? 'SAVED_CARD'
					: paymentMethod,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isParticularPaymentMethod
					? TRIGGERED_BY.USER
					: TRIGGERED_BY.AUTOMATIC,

				...(isPaymentMethod.isCard &&
					paymentMethodInfo?.paymentGatewayType ===
						PAYMENT_GATEWAY_TYPE.CHECKOUT && {
						[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
							isCheckoutFlowSDKEnabledForCard
								? 'Flows'
								: 'Frames',
					}),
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

	getBookingDataValidity = (
		paymentMethod: TPaymentMethod,
		savedCardDetails?: TSavedCardDetails,
	) => {
		const {
			booking,
			breakup,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;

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
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
		});

		return bookingDataValidity;
	};

	validateBookingRequest = (
		paymentMethod: TPaymentMethod,
		savedCardDetails?: TSavedCardDetails,
	) => {
		const { breakup, supportedPaymentMethods } = this.props;

		const finalPrice = getPricePayable(breakup);

		const bookingDataValidity = this.getBookingDataValidity(
			paymentMethod,
			savedCardDetails,
		);

		this.sendBookButtonClickedEvent({
			isValid: bookingDataValidity.isValid,
		});

		const isAffirmPaymentSelectedAndIneligible =
			isAffirmPaymentSelectedAndIneligibleFn({
				paymentMethod,
				supportedPaymentMethods,
				checkoutAmount: this.getProcessedData().billablePrice,
			});

		if (
			(!paymentMethod && finalPrice > 0) ||
			isAffirmPaymentSelectedAndIneligible
		) {
			notify.show({
				text: strings.SELECT_PAYMENT_METHOD,
				type: 'error',
				timeout: 3000,
			});
			scrollToPaymentMethodsContainer({ isMobile: true });
			return;
		}

		if (!bookingDataValidity.isValid) {
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: true }), 100);
			notify.show({
				text: bookingDataValidity.error,
				type: 'error',
				timeout: 3000,
			});
		}

		return bookingDataValidity;
	};

	onMakeBooking = (
		paymentMethod: TPaymentMethod,
		savedCardDetails?: TSavedCardDetails,
	) => {
		const bookingDataValidity = this.validateBookingRequest(
			paymentMethod,
			savedCardDetails,
		);

		if (!bookingDataValidity) return;

		if (bookingDataValidity.isValid) {
			return this.initiateBooking();
		}
	};

	onClickBook = () => {
		const { isBookNowClicked, paymentMethod, savedCardDetails } =
			this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
					forceValidate: true,
				},
				() => {
					this.onMakeBooking(paymentMethod, savedCardDetails);

					// if the payment method is card and the saved card id is not present and the checkout flow sdk is present, then tokenize the card to check for the card errors
					if (
						paymentMethod === PAYMENT_METHOD.CARD &&
						!savedCardDetails?.savedCardId &&
						(window as any).CheckoutFlow
					) {
						(window as any).CheckoutFlow.tokenizeCard();
					}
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

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	renderPaymentButton = ({
		isApplePaySelected,
		isPayPalSelected,
		isPayPalPayLaterSelected,
		isGooglePaySelected,
		callToAction,
		onClickCallback,
		bookingStatus,
	}: {
		isApplePaySelected: boolean;
		isGooglePaySelected: boolean;
		isPayPalSelected: boolean;
		isPayPalPayLaterSelected: boolean;
		callToAction: string;
		onClickCallback: () => void;
		bookingStatus: string;
	}) => {
		const language = this.props.lang;

		return (
			<PaymentMethodButton
				isApplePaySelected={isApplePaySelected}
				isPayPalSelected={isPayPalSelected}
				isPayPalPayLaterSelected={isPayPalPayLaterSelected}
				isGooglePaySelected={isGooglePaySelected}
				lang={language}
				onClick={onClickCallback}
				paypalSDKOnClick={() =>
					this.onMakeBooking(this.state.paymentMethod)
				}
				getBookingRequest={this.getBookingRequest}
				onPaymentCapture={this.props.onStageChange}
				callToAction={callToAction}
				disableButton={bookingStatus === BOOKING_STATUS.PENDING}
				validateRequest={() => {
					this.setState({
						forceValidate: true,
						isBookNowClicked: true,
					});
					return this.getBookingDataValidity(
						this.state.paymentMethod,
						this.state.savedCardDetails,
					);
				}}
				dataQaId={'seatmap-checkout-cta-button'}
				dataQaMarker={'seatmap-checkout-cta-button'}
			/>
		);
	};

	render() {
		const {
			forceValidate,
			isKeyBoardOpen,
			paymentMethod,
			showLoader,
			isVendorSwipeSheetOpen,
		} = this.state;
		const {
			booking,
			host,
			onPromoCodeInputChange,
			checkoutMetadata,
			setPaymentError,
			location,
			product,
			pricing,
			lang,
		} = this.props as any;
		const { pricePayable, profileType } = this.getProcessedData();
		const { onClickCallback } = this.getButtonAction();
		let { callToAction } = this.getButtonAction();
		const { selectedTourId } = booking;
		const bookingStatus = this.getBookingStatus(booking);
		const isApplePaySelected = paymentMethod === PAYMENT_METHOD.APPLE_PAY;
		const isPayPalSelected = paymentMethod === PAYMENT_METHOD.PAYPAL;
		const isPayPalPayLaterSelected =
			paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER;
		const isGooglePaySelected = paymentMethod === PAYMENT_METHOD.GOOGLE_PAY;
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const vendorIds = getVendorIdsForTours(false, pricing, booking);

		if (showLoader) {
			return <BrandLoader isLoading />;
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
					<NewBookingItineraryCard
						id={product?.id}
						isCombo={false}
						showTimerStrip={false}
						renderPaymentButton={() =>
							this.renderPaymentButton({
								isApplePaySelected,
								isGooglePaySelected,
								isPayPalSelected,
								isPayPalPayLaterSelected,
								callToAction,
								onClickCallback,
								bookingStatus,
							})
						}
						isKeyBoardOpen={isKeyBoardOpen}
					/>

					<Conditional if={!isApplePaySelected}>
						<PaymentFailureModal
							booking={booking}
							bookingStatus={bookingStatus}
							setPaymentError={setPaymentError}
							location={location}
							paymentMethod={paymentMethod}
							isMobile
						/>
					</Conditional>

					<BookingUserDetails
						profileType={profileType}
						forceValidate={forceValidate}
						lang={lang}
					>
						<PromoCode
							id={product?.id}
							onPromoCodeApply={this.handlePromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
							isCombo={(this as any).isCombo}
						/>
					</BookingUserDetails>

					<FlexibleCancellationToggle isMobile />

					<Conditional if={pricePayable}>
						{this.getPaymentSection()}
					</Conditional>
					<CheckoutFootnote
						onCheckboxToggle={this.onCheckboxToggle}
						host={host}
						checkboxState={!this.state.userSubscribed}
						openVendorSwipesheet={() => {
							trackEvent({
								eventName: 'SP Details Swipesheet Opened',
							});
							this.setState({
								isVendorSwipeSheetOpen: true,
							});
						}}
					/>
					<VendorDetailSwipeSheet
						onClose={() => {
							trackEvent({
								eventName: 'SP Details Swipesheet Closed',
							});

							this.setState({ isVendorSwipeSheetOpen: false });
						}}
						vendorIds={vendorIds}
						isOpen={isVendorSwipeSheetOpen}
					/>
				</div>
			</div>
		);
	}
}

// @ts-expect-error TS(2345): Argument of type 'typeof SeatmapCheckout' is not a... Remove this comment to see the full error message
export default withCookies(withRouter(SeatmapCheckout));
