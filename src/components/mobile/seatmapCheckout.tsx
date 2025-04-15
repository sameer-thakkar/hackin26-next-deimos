import type { Ref } from 'react';
import { createRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';

import { Button } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import BookingUserDetails from 'Containers/mobile/customFields';

import { isAffirmPaymentSelectedAndIneligibleFn } from 'Components/common/affirmPromotionalMessages';
import ApplePayButton from 'Components/common/applePayButton';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { FlexibleCancellationToggle } from 'Components/common/flexibleCancellation/flexibleCancellationToggle';
import GooglePayButton from 'Components/common/googlePayButton';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import PayPalButton from 'Components/common/payPalButton';
import RenderOneOf from 'Components/common/renderOneOf';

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
	hasRedirectedFromPaymentFlow,
} from 'Utils/paymentUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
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
		initialWidth: window.innerWidth,
		initialHeight: window.innerHeight,
		windowWidth: window.innerWidth,
		windowHeight: window.innerHeight,
		checkoutStarted: false,
		paymentMethod: null,
		showLoader: false,
		isBookNowClicked: false,
		userSubscribed: true,
		isVendorSwipeSheetOpen: false,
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
		} = this.props as any;
		const { windowWidth, windowHeight, checkoutStarted, paymentMethod } =
			this.state;
		const { supportedPaymentMethods: prevSupportedPaymentMethods } =
			prevProps;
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
			const isPaymentMethod = checkWhichPaymentMethod(paymentMethod);
			const isParticularPaymentMethod =
				isPaymentMethod.isCard || isPaymentMethod.isFpx;

			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isParticularPaymentMethod
					? TRIGGERED_BY.USER
					: TRIGGERED_BY.AUTOMATIC,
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

	getBookingDataValidity = (paymentMethod: TPaymentMethod) => {
		const {
			booking,
			breakup,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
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
		});

		return bookingDataValidity;
	};

	validateBookingRequest = (paymentMethod: TPaymentMethod) => {
		const { breakup, supportedPaymentMethods } = this.props;

		const finalPrice = getPricePayable(breakup);

		const bookingDataValidity = this.getBookingDataValidity(paymentMethod);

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
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			scrollToPaymentMethodsContainer({ isMobile: true });
			return;
		}

		if (!bookingDataValidity.isValid) {
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: true }), 100);
			notify.show(bookingDataValidity.error, 'error', 3000);
		}

		return bookingDataValidity;
	};

	onMakeBooking = (paymentMethod: TPaymentMethod) => {
		const bookingDataValidity = this.validateBookingRequest(paymentMethod);

		if (!bookingDataValidity) return;

		if (bookingDataValidity.isValid) {
			return this.initiateBooking();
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

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	renderPaymentButton = ({
		isApplePaySelected,
		isPayPalSelected,
		isGooglePaySelected,
		callToAction,
		onClickCallback,
		bookingStatus,
	}: {
		isApplePaySelected: boolean;
		isGooglePaySelected: boolean;
		isPayPalSelected: boolean;
		callToAction: string;
		onClickCallback: () => void;
		bookingStatus: string;
	}) => {
		const language = this.props.lang;

		return (
			<RenderOneOf
				positionalConditions={[
					isApplePaySelected,
					isPayPalSelected,
					isGooglePaySelected,
					true,
				]}
			>
				<ApplePayButton lang={language} onClick={onClickCallback} />
				<PayPalButton
					onClick={onClickCallback}
					paypalSDKOnClick={() =>
						this.onMakeBooking(this.state.paymentMethod)
					}
					validateRequest={() => {
						this.setState({
							forceValidate: true,
							isBookNowClicked: true,
						});
						return this.getBookingDataValidity(
							this.state.paymentMethod,
						);
					}}
					getBookingRequest={this.getBookingRequest}
					onPaymentCapture={this.props.onStageChange}
					lang={language}
				/>
				<GooglePayButton onClick={onClickCallback} lang={language} />
				<Button
					as={'button'}
					primaryText={callToAction}
					onClick={onClickCallback}
					state={
						bookingStatus === BOOKING_STATUS.PENDING
							? 'disabled'
							: 'default'
					}
					data-qa-marker={'seatmap-checkout-cta-button'}
					data-qa-id={'seatmap-checkout-cta-button'}
				/>
			</RenderOneOf>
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
