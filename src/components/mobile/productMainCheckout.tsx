import type { Ref } from 'react';
import { createRef } from 'react';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import enhanceWithThunkErrors from 'HOC/thunkErrorEnhancer';
import withCookies from 'HOC/withCookies';

import BookingUserDetails from 'Containers/mobile/customFields';
import GenericDrawer from 'Containers/mobile/genericDrawer';

import { isAffirmPaymentSelectedAndIneligibleFn } from 'Components/common/affirmPromotionalMessages';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import NewCustomFields from 'Components/common/CustomFields';
import { FlexibleCancellationToggle } from 'Components/common/flexibleCancellation/flexibleCancellationToggle';
import { notify } from 'Components/common/notify';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import RenderOneOf from 'Components/common/renderOneOf';
import Timer from 'Components/common/timer';

import {
	sendVariableToDataLayer,
	trackEvent,
	trackMwebDrawer,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
	getSeatNumbers,
	hasReservedSessionExpired,
	isExternalSeatmapProduct,
	loadRecaptchaSdk,
} from 'Utils/bookingFlowUtils';
import {
	getPrimaryUserTraitsFromBooking,
	getVendorIdsForTours,
} from 'Utils/bookingUtils';
import {
	getUpdatedUserFieldCount,
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import {
	getHeadoutDiscountPercentage,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { hasRedirectedFromPaymentFlow } from 'Utils/paymentUtils';
import { hasComboVariants } from 'Utils/productUtils';
import { isRecaptchaEnabledTGID } from 'Utils/recaptchaUtils';
import { getSelectPageURL, isReservationFlow } from 'Utils/reserveUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import {
	validateCardDetailsInBookingData,
	validateRequiredCvvForSavedCard,
} from 'Utils/validationUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	APPLE_PAY,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
	LIVE_PRICING,
	PAGE_TYPE,
	PAYMENT_METHOD,
	RESERVATION_SESSION_STORAGE_KEY,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { PaymentSection } from './reserveNowPayLater/paymentSection';
import { CheckoutFootnote } from './checkoutFootnote';
import { BookingItineraryCard as NewBookingItineraryCard } from './compactBookingItineraryCard';
import ContextualErrorCard from './contextualErrorCard';
import { PromoCode } from './promoCode';

const LivePriceModal = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LivePriceModal' */ 'Components/common/livePriceModal'
		),
);

const VendorDetailSwipeSheet = dynamic(() =>
	import(
		/* webpackChunkName: 'VendorDetail' */
		'Components/mobile/compactBookingItineraryCard/components/swipesheet/vendorDetail'
	).then(module => module.VendorDetailSwipeSheet),
);

const ReleaseModalWrapper = styled.div`
	padding: 1.5rem;
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.5rem;
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const ModalCTASectionWrapper = styled.div`
	display: flex;
	justify-content: space-between;
`;

const ModalCTAWrapper = styled.div`
	width: 48%;
	max-width: 168px;
	&:only-child {
		width: 100%;
		max-width: none;
	}
`;

const ModalConfirmButton = styled.button<{
	isDesktop?: boolean;
	isSecondary?: boolean;
	isHalfWidth?: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-top': 11,
				'padding-bottom': 13,
			},
			isDesktop,
		)}
	background-color:${({ isSecondary }) =>
		isSecondary ? colors.PURPS_LEVEL[10] : colors.PURPS};
	color: ${({ isSecondary }) => (isSecondary ? colors.PURPS : colors.WHITE)};
	border-radius: 8px;
	width: 100%;
	${({ isHalfWidth }) => isHalfWidth && 'max-width:384px;'}
`;

class ProductMainCheckout extends ProductMainCheckoutBase {
	// @ts-expect-error TS(2416): Property 'state' in type 'ProductMainCheckout' is ... Remove this comment to see the full error message
	state = {
		isErrorCardShown: false,
		isBookingDetailsError: true,
		isKeyBoardOpen: false,
		initialWidth: typeof window !== 'undefined' ? window.innerWidth : null,
		initialHeight:
			typeof window !== 'undefined' ? window.innerHeight : null,
		windowWidth: typeof window !== 'undefined' ? window.innerWidth : null,
		windowHeight: typeof window !== 'undefined' ? window.innerHeight : null,
		isBookNowClicked: false,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
		userSubscribed: true,
		showLivePricePopup: false,
		livePricingReady: false,
		showLoader: true,
		livePriceCheckInProgress: false,
		isVendorSwipeSheetOpen: false,
		isReserveNowPayLaterDisabled: false,
		savedCardDetails: {
			savedCardId: undefined,
			tokenizedCvv: '',
			isCvvRequired: false,
			cardScheme: '',
		},
		hasSentCheckoutStartedForSavedCards: false,
	};

	bookingContainerRef: Ref<HTMLDivElement> = createRef();

	componentDidMount() {
		super.componentDidMount();
		const {
			booking,
			pricing,
			cookies,
			user,
			onFetchBreakup,
			onFetchCheckoutMetadata,
			fetchUserDetails,
			product,
		} = this.props;
		const { id } = booking;
		onFetchBreakup({
			id,
			booking,
			pricing,
			fetchBreakupForAllBookings: true,
		});
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		if (!user) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			fetchUserDetails({ cookies });
		}
		if (
			(isReservationFlow(product) || isExternalSeatmapProduct(product)) &&
			hasReservedSessionExpired({
				product,
				booking,
			})
		) {
			this.setState({
				hasReservedSessionExpired: true,
				showBookButton: false,
			});
		} else {
			this.setState({
				hasReservedSessionExpired: hasReservedSessionExpired({
					product,
					booking,
				}),
			});
		}
		window.addEventListener('resize', this.handleResize);

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});

		if (isRecaptchaEnabledTGID(id)) loadRecaptchaSdk();
	}

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			booking,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			product,
			location,
			breakup,
			savedCards,
			user,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props as any;

		const {
			isBookingDetailsError,
			windowWidth,
			windowHeight,
			checkoutStarted,
			paymentMethod,
			savedCardDetails,
		} = this.state;
		const { paymentMethod: prevPaymentMethod } = prevState;
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
			customPaymentFieldValues: prevCustomPaymentFieldValues,
			supportedPaymentMethods: prevSupportedPaymentMethods,
		} = prevProps;
		const { pricePayable, promoCodeDiscount, walletCreditsUsed } =
			this.getProcessedData();
		// Avoid sending request to other payment methods for 0$ payments and switch to the default CTA
		if (
			paymentMethod !== PAYMENT_METHOD.CARD &&
			pricePayable === 0 &&
			(promoCodeDiscount !== 0 || walletCreditsUsed > 0)
		) {
			this.setState({
				paymentMethod: PAYMENT_METHOD.CARD,
			});
		}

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
		const finalPrice = getPricePayable(breakup);
		const { paxValidation, paxAvailability, tour } =
			this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paxValidation,
			paxAvailability,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo: (this as any).isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
		});

		this.handlePostRedirectionLoadingState(window?.location || location);

		if (breakup) {
			if (breakup !== prevProps.breakup) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});

				const headoutDiscountPercentage =
					getHeadoutDiscountPercentage(booking);

				sendVariableToDataLayer({
					name: 'headoutDiscountPercentage',
					value: headoutDiscountPercentage,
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

		if (isBookingDetailsError === bookingDataValidity.isValid) {
			this.setState({
				isBookingDetailsError: !bookingDataValidity.isValid,
			});
		}
		const bookingStatus = this.getBookingStatus(booking);
		//Re-enable the Book Button if Error Comes
		if (
			bookingStatus === BOOKING_STATUS.ERROR &&
			bookingStatus !== this.getBookingStatus(prevBooking)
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
		const { updatedUserCount } = getUpdatedUserFieldCount({
			booking,
			prevBooking,
			isCombo: (this as any).isCombo,
		});
		if (userFieldsValidity.isValid && updatedUserCount > 0) {
			const { name, email, phone } = getPrimaryUserTraitsFromBooking({
				booking,
				isCombo: (this as any).isCombo,
			});
			trackEvent({
				eventName: 'Checkout Customer All Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Is Primary Guest Only':
					userFieldsValidity.userFieldsSize === 1,
				'User Name': name,
				'User Email': email,
				'User Phone': phone,
			});
		}
		let didPaymentDetailsUpdate = paymentCard !== prevPaymentCard;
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
			didPaymentDetailsUpdate =
				paymentMethod !== prevPaymentMethod ||
				prevCustomPaymentFieldValues !== customPaymentFieldValues;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }: any) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity && didPaymentDetailsUpdate) {
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			this.debouncedTrackPaymentDetailsAdded({
				paymentMethod,
				paymentCard,
			});
		}
	}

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

	handleResize = () => {
		this.setState({
			windowWidth: window.innerWidth,
			windowHeight: window.innerHeight,
		});
	};

	checkIfKeyboardOpen = (newDimension: any, prevStateKeyboardOpen: any) => {
		const { newWidth, newHeight } = newDimension;
		const { initialWidth, initialHeight } = this.state;
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		const changeInWidth = ((initialWidth - newWidth) / initialWidth) * 100;
		const changeInHeight =
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			((initialHeight - newHeight) / initialHeight) * 100;
		const keyBoardOpenStatus = !!(changeInWidth < 5 && changeInHeight > 20);
		if (prevStateKeyboardOpen !== keyBoardOpenStatus) {
			this.setState({
				isKeyBoardOpen: keyBoardOpenStatus,
			});
		}
	};

	getBookingStatus = (booking: any) => booking?.bookingResponse?.status;

	performLivePriceCheck = async () => {
		const { onValidateBookingLivePriceBreakup, booking, pricing, product } =
			this.props;

		let applePaySession: any = null;
		if (this.state.paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			const request = this.getApplePayRequestObject();
			applePaySession = new (window as any).ApplePaySession(
				APPLE_PAY.VERSION,
				request,
			);
			this.setState({
				livePriceCheckInProgress: true,
			});
		}

		const { priceDelta } = await onValidateBookingLivePriceBreakup({
			booking,
			pricing,
			product,
		});

		if (priceDelta && priceDelta !== 0) {
			this.setState({
				showLivePricePopup: true,
				livePricingReady: true,
				livePriceCheckInProgress: false,
			});

			return LIVE_PRICING.PRICE_CHANGED;
		} else {
			// If Prices have not changed, proceed to make booking.
			this.setState({
				livePricingReady: true,
				livePriceCheckInProgress: false,
			});

			return this.initiateBooking(applePaySession);
		}
	};

	onLivePriceModalClose = ({ noTrack }: { noTrack?: boolean } = {}) => {
		if (!noTrack)
			trackEvent({
				eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CLOSED,
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Live Pricing',
			});
		this.setState({
			livePricingReady: false,
			showLivePricePopup: false,
		});
	};

	getBookingDataValidity = () => {
		const {
			booking,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			breakup,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;
		const { paymentMethod, savedCardDetails } = this.state;
		const finalPrice = getPricePayable(breakup);
		const { paxValidation, paxAvailability, tour } =
			this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paxValidation,
			paxAvailability,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo: (this as any).isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
		});

		return bookingDataValidity;
	};

	validateBookingRequest = () => {
		const { supportedPaymentMethods, breakup } = this.props;
		const { paymentMethod } = this.state;
		const finalPrice = getPricePayable(breakup);

		const bookingDataValidity = this.getBookingDataValidity();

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
			notify.show({
				text: bookingDataValidity.error,
				type: 'error',
				timeout: 3000,
			});
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: true }), 100);
		}

		return bookingDataValidity;
	};

	onMakeBooking = (applePaySession: any = null) => {
		const { livePricingSupported, id } = this.props.product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const bookingDataValidity = this.validateBookingRequest();

		if (!bookingDataValidity?.isValid) {
			this.props.setCustomFieldValidationError?.({
				id,
				customFieldValidationError: true,
			});
			return;
		}

		if (bookingDataValidity.isValid) {
			if (isLivePricingEnabled && !this.state.livePricingReady) {
				return this.performLivePriceCheck();
			}

			return this.initiateBooking(applePaySession);
		}
	};

	onClickBook = () => {
		const {
			isBookNowClicked,
			paymentMethod,
			savedCardDetails: { savedCardId },
		} = this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
					forceValidate: true,
				},
				() => {
					this.onMakeBooking();

					// if the payment method is card and the saved card id is not present and the checkout flow sdk is present, then tokenize the card to check for the card errors
					if (
						paymentMethod === PAYMENT_METHOD.CARD &&
						!savedCardId &&
						(window as any).CheckoutFlow
					) {
						(window as any).CheckoutFlow.tokenizeCard();
					}
				},
			);
		}
	};

	getButtonText = () =>
		strings.CPCB_CONFIRM_N_PAY || strings.CPCB_CONFIRM_N_PAY;

	getButtonAction = () => {
		return {
			callToAction: strings.CPCB_CONFIRM_N_PAY,
			onClickCallback: this.onClickBook,
		};
	};

	/* Error handling HOC calls this function */
	handleThunkError = (error: any) => {
		if (error === THUNK_ERROR_CODES.INVENTORY_EXPIRED) {
			this.setState({ isErrorCardShown: true });
			window.document.body.className +=
				window.document.body.className === ''
					? 'overflow-hidden'
					: ' overflow-hidden';
			(this.props as any).clearThunkError(
				THUNK_ERROR_TYPES.CHECKOUT_PAGE,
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

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	dismissTimeoutModal = () => {
		const {
			onDateChange,
			// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTimeChange,
			onPeopleChange,
			// @ts-expect-error TS(2339): Property 'onTourChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTourChange,
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
			onVariantChange,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			product,
		} = this.props;
		const { id } = product;
		remove(RESERVATION_SESSION_STORAGE_KEY);
		onDateChange({ id, date: null });
		onTimeChange({ id, time: null, defaultSelection: true }, true);
		onPeopleChange({
			selectionMap: null,
			groupSize: null,
			defaultSelection: true,
		});
		onTourChange({
			id,
			tourId: null,
			defaultSelection: true,
		});
		onVariantChange({
			id,
			variantId: null,
			defaultSelection: true,
		});
		const redirectUrl = isExternalSeatmapProduct(product)
			? `/book/${id}/${BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT}`
			: getSelectPageURL(id);
		router.push(redirectUrl);
	};

	renderCheckoutTimeRemaining = ({ savedSessions }: any) => {
		const {
			product: { id },
			booking: { selectedVariantId },
		} = this.props;

		return (
			<Timer
				expiryTime={
					new Date(
						savedSessions?.[id]?.[
							selectedVariantId
						]?.reserveSessionExpiry,
					)
				}
				text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
				onTimeOver={() => {
					this.setState({
						isReserveSessionExpired: true,
						hasReservedSessionExpired: true,
						showBookButton: false,
					});
				}}
			></Timer>
		);
	};

	renderPaymentButton = ({
		isApplePaySelected,
		isPayPalSelected,
		isPayPalPayLaterSelected,
		isGooglePaySelected,
		callToAction,
		onClickCallback,
		dataQaMarker,
	}: {
		isApplePaySelected: boolean;
		isGooglePaySelected: boolean;
		isPayPalSelected: boolean;
		isPayPalPayLaterSelected: boolean;
		callToAction: string;
		onClickCallback: () => void;
		dataQaMarker?: string;
	}) => {
		const { lang, onStageChange } = this.props;

		return (
			<PaymentMethodButton
				lang={lang}
				onClick={onClickCallback}
				paypalSDKOnClick={this.onMakeBooking as any}
				getBookingRequest={this.getBookingRequest}
				onPaymentCapture={onStageChange}
				validateRequest={() => {
					this.setState({
						forceValidate: true,
						isBookNowClicked: true,
					});
					return this.validateBookingRequest();
				}}
				callToAction={callToAction}
				dataQaMarker={dataQaMarker}
				isApplePaySelected={isApplePaySelected}
				isPayPalSelected={isPayPalSelected}
				isPayPalPayLaterSelected={isPayPalPayLaterSelected}
				isGooglePaySelected={isGooglePaySelected}
			/>
		);
	};

	render() {
		const {
			booking,
			host,
			product,
			onPromoCodeInputChange,
			domainConfig,
			children,
			setPaymentError,
			location,
			supportedPaymentMethods,
			pricing,
			lang,
			isUserFieldsRevampExperiment,
		} = this.props as any;

		const { id } = product;
		const { selectedVariantId } = booking;
		const {
			isKeyBoardOpen,
			isErrorCardShown,
			paymentMethod,
			showBookButton,
			// @ts-expect-error TS(2339): Property 'forceValidate' does not exist on type '{... Remove this comment to see the full error message
			forceValidate,
			// @ts-expect-error TS(2339): Property 'hasReservedSessionExpired' does not exist ... Remove this comment to see the full error message
			hasReservedSessionExpired,
			showLivePricePopup,
			showLoader,
			livePriceCheckInProgress,
			isVendorSwipeSheetOpen,
		} = this.state;

		const { selectedDate, selectedTime, selectedTourId } = booking;
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const hasMissingSelections =
			!(this as any).isCombo &&
			(!selectedDate || !selectedTime || !selectedTourId);

		if (showLoader || hasMissingSelections) {
			return <BrandLoader isLoading />;
		}

		const { pricePayable, profileType, currency } = this.getProcessedData();
		const { onClickCallback } = this.getButtonAction();
		let { callToAction } = this.getButtonAction();
		const bookingStatus = this.getBookingStatus(booking);
		const isApplePaySelected = paymentMethod === PAYMENT_METHOD.APPLE_PAY;
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		const isPayPalSelected = paymentMethod === PAYMENT_METHOD.PAYPAL;
		const isPayPalPayLaterSelected =
			paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER;
		const isGooglePaySelected = paymentMethod === PAYMENT_METHOD.GOOGLE_PAY;
		const showTimer =
			(isReservationFlow(product) || isExternalSeatmapProduct(product)) &&
			!!savedSessions &&
			!hasReservedSessionExpired;
		const shouldRenderPaypalViaSDK = supportedPaymentMethods?.filter(
			({ paymentMethod }: any) => paymentMethod === PAYMENT_METHOD.PAYPAL,
		)?.[0]?.metadata;
		const vendorIds = getVendorIdsForTours(
			(this as any).isCombo,
			pricing,
			booking,
		);
		const noPricePayable = formatPrice(0, currency);

		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
				ref={this.bookingContainerRef}
			>
				{children}
				<div className='checkout-page-container'>
					<Conditional
						if={
							(isReservationFlow(product) ||
								isExternalSeatmapProduct(product)) &&
							hasReservedSessionExpired
						}
					>
						<GenericDrawer
							content={
								<>
									{/* @ts-expect-error TS(2769): No overload matches this call. */}
									<ReleaseModalWrapper isDesktop>
										<h3 className='modal-content-heading'>
											{
												strings.BROADWAY_SELECT
													.TIMEOUT_HEADING
											}
										</h3>
										<p className='modal-content-text'>
											{
												strings.BROADWAY_SELECT
													.TIMEOUT_TEXT
											}
										</p>
									</ReleaseModalWrapper>
								</>
							}
							cta={
								<ModalCTASectionWrapper>
									<ModalCTAWrapper>
										<ModalConfirmButton
											onClick={this.dismissTimeoutModal}
										>
											{
												strings.BROADWAY_SELECT
													.TIMEOUT_CTA_TEXT
											}
										</ModalConfirmButton>
									</ModalCTAWrapper>
								</ModalCTASectionWrapper>
							}
							onVisibilityChange={({ isVisible }) => {
								trackMwebDrawer({
									isOpen: isVisible,
									flowType: ANALYTICS_FLOW_TYPE.RESERVE,
									tgid: product.id,
									eventLabelStart:
										'Broadway Confirm Selection Drawer',
									[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
								});
							}}
							onClose={this.dismissTimeoutModal}
						/>
					</Conditional>

					<Conditional
						if={!isApplePaySelected || livePriceCheckInProgress}
					>
						<PaymentFailureModal
							booking={booking}
							bookingStatus={bookingStatus}
							setPaymentError={setPaymentError}
							location={location}
							paymentMethod={paymentMethod}
							isMobile
						/>
					</Conditional>

					<NewBookingItineraryCard
						id={id}
						seatNumbers={getSeatNumbers(
							savedSessions,
							id,
							selectedVariantId,
						)}
						isCombo={(this as any).isCombo}
						isKeyBoardOpen={isKeyBoardOpen}
						renderPaymentButton={() =>
							showBookButton
								? this.renderPaymentButton({
										isApplePaySelected,
										isPayPalSelected,
										isPayPalPayLaterSelected,
										isGooglePaySelected,
										callToAction:
											booking?.isReserveNowPayLaterSelected
												? strings.formatString(
														strings
															.RESERVE_NOW_PAY_LATER
															.BOOK_NOW_AT,
														noPricePayable,
												  )
												: callToAction,
										onClickCallback,
										dataQaMarker: 'Confirm & pay',
								  })
								: null
						}
						renderCheckoutTimeRemaining={() =>
							this.renderCheckoutTimeRemaining({
								savedSessions,
							})
						}
						showTimerStrip={showTimer}
						isReserveNowPayLaterSelected={
							booking?.isReserveNowPayLaterSelected
						}
						isReserveNowPayLaterDisabled={
							this.state.isReserveNowPayLaterDisabled
						}
					/>

					<RenderOneOf
						positionalConditions={[
							product?.flowType !== BOOKING_FLOW_TYPE.COMBO &&
								isUserFieldsRevampExperiment,
							!(
								product?.flowType !== BOOKING_FLOW_TYPE.COMBO &&
								isUserFieldsRevampExperiment
							),
						]}
					>
						<NewCustomFields />
						<BookingUserDetails
							profileType={profileType}
							isCombo={(this as any).isCombo}
							forceValidate={forceValidate}
							addBottomSpacing={!pricePayable}
							setVerifyEmailFieldMatchingStatus={
								this.setVerifyEmailFieldMatchingStatus
							}
							setInvalidEmailCharacterErrorMessage={
								this.setInvalidEmailCharacterErrorMessage
							}
							lang={lang}
						>
							<PromoCode
								id={product?.id}
								onPromoCodeApply={this.handlePromoCodeApply}
								onPromoCodeInputChange={onPromoCodeInputChange}
								isCombo={(this as any).isCombo}
							/>
						</BookingUserDetails>
					</RenderOneOf>

					<FlexibleCancellationToggle isMobile />
					<Conditional if={pricePayable > 0}>
						<PaymentSection
							isReserveNowPayLaterSelected={
								booking?.isReserveNowPayLaterSelected
							}
							isReserveNowPayLaterDisabled={
								this.state.isReserveNowPayLaterDisabled
							}
						/>
						{this.getPaymentSection()}
					</Conditional>
					<CheckoutFootnote
						onCheckboxToggle={this.onCheckboxToggle}
						host={host}
						checkboxState={!this.state.userSubscribed}
						isCombo={(this as any).isCombo}
						openVendorSwipesheet={() => {
							trackEvent({
								eventName: 'SP Details Swipesheet Opened',
							});
							this.setState({
								isVendorSwipeSheetOpen: true,
							});
						}}
					/>

					<Conditional
						if={
							isErrorCardShown &&
							paymentMethod === PAYMENT_METHOD.CARD
						}
					>
						<div className='full-page-error'>
							<ContextualErrorCard
								title={strings.CPPM_CONTEXT_ERROR_BOARD.title}
								description={
									strings.CPPM_CONTEXT_ERROR_BOARD.description
								}
								ctaText={
									strings.CPPM_CONTEXT_ERROR_BOARD.ctxtext
								}
								onClickCta={Router.reload}
								showCta={true}
							/>
						</div>
					</Conditional>
					<Conditional if={showLivePricePopup}>
						<LivePriceModal
							id={id}
							onClose={this.onLivePriceModalClose}
							onCheckout={() => {
								if (
									(isPayPalSelected ||
										isPayPalPayLaterSelected) &&
									shouldRenderPaypalViaSDK
								) {
									this.onLivePriceModalClose();
								} else {
									onClickCallback();
								}
							}}
						/>
					</Conditional>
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

export default withCookies(
	withRouter(
		// @ts-ignore
		enhanceWithThunkErrors(
			ProductMainCheckout,
			THUNK_ERROR_TYPES.CHECKOUT_PAGE,
		),
	),
);
