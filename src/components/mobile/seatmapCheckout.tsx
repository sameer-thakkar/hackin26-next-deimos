import { createRef, MutableRefObject, Ref } from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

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
import { showCustomCheckoutCTACopy } from 'Utils/bookingUtils';
import {
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import { getPricePayable, getRetailPriceInUSD } from 'Utils/breakupUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { hasRedirectedFromPaymentFlow } from 'Utils/paymentUtils';
import { getPrimaryCollectionId } from 'Utils/productUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import {
	BOOKING_STATUS,
	C1_COLLECTION_SKIPPED_CTA_EXPT,
	EXPRESS_CHECKOUT_OPTIONS,
	PAYMENT_METHOD,
	TGID_SKIPPED_FOR_CTA_EXP,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import CheckoutInformationalBanner from '../common/informationalBanner';
import { notify } from '../common/notify';
import { ProductMainCheckout } from '../common/productMainCheckout';

import { BookingItineraryCard } from './bookingItineraryCard/bookingItineraryCard';
import { TotalPayable } from './bookingItineraryCard/components/totalPayable';
import { CheckoutFootnote } from './checkoutFootnote';
import { BookingItineraryCard as NewBookingItineraryCard } from './compactBookingItineraryCard';
import { PromoCode } from './promoCode';
import WhyHeadoutStrip from './whyHeadoutStrip';

const ButtonContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	bottom: 0;
	background: #fff;
	z-index: 999;
	padding: 0.75rem 1.5rem;
	box-shadow: 0px -4px 12px 0px rgba(0, 0, 0, 0.08);
	gap: 1rem;

	.checkout-confirm-button {
		width: 100%;
		border-radius: 0.5rem;
		height: initial;
		padding: 0.6875rem 0 0.8125rem;

		.btn-text-wrapper {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
		}
	}
`;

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
			lang,
			hsid,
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

					if (
						(lang === 'de' || lang === 'it') &&
						!TGID_SKIPPED_FOR_CTA_EXP.includes(
							Number(product?.id),
						) &&
						!C1_COLLECTION_SKIPPED_CTA_EXPT.includes(
							Number(getPrimaryCollectionId(product)),
						)
					) {
						getABTestingVariantBySandboxId(
							EXPERIMENT_NAMES.DE_IT_CTA_COPY,
							hsid,
						);
					}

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
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]:
					paymentMethod === PAYMENT_METHOD.CARD ||
					paymentMethod === PAYMENT_METHOD.IDEAL ||
					paymentMethod === PAYMENT_METHOD.FPX_ONLINE_BANKING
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

	validateBookingRequest = (paymentMethod: string) => {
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

		if (!paymentMethod && finalPrice > 0) {
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			scrollToPaymentMethodsContainer({ isMobile: true });
			return;
		}

		if (bookingDataValidity.isValid) {
			this.sendBookButtonClickedEvent({
				isValid: bookingDataValidity.isValid,
			});
		} else {
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: true }), 100);
			notify.show(bookingDataValidity.error, 'error', 3000);
		}

		return bookingDataValidity;
	};

	onMakeBooking = (paymentMethod: any) => {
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
		callToAction: showCustomCheckoutCTACopy({
			hsid: this.props.hsid,
			lang: this.props.lang,
			tgid: this.props.product?.id,
			collectionId: getPrimaryCollectionId(this.props.product),
		})
			? strings.CUSTOM_CTA_EXPERIMENT_TEXT
			: strings.CPCB_CONFIRM_N_PAY,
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
		height,
	}: {
		isApplePaySelected: boolean;
		isGooglePaySelected: boolean;
		isPayPalSelected: boolean;
		callToAction: string;
		onClickCallback: () => void;
		bookingStatus: string;
		height?: string;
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
					paypalSDKOnClick={this.onMakeBooking}
					validateRequest={() => {
						this.setState({
							forceValidate: true,
							isBookNowClicked: true,
						});
						return this.validateBookingRequest(
							this.state.paymentMethod,
						);
					}}
					getBookingRequest={this.getBookingRequest}
					onPaymentCapture={this.props.onStageChange}
					lang={language}
				/>
				<GooglePayButton onClick={onClickCallback} lang={language} />
				<Button
					size='large'
					color='purps'
					variant='primary'
					height={height ?? '3.125rem'}
					text={callToAction}
					onClick={onClickCallback}
					disabled={bookingStatus === BOOKING_STATUS.PENDING}
				/>
			</RenderOneOf>
		);
	};

	render() {
		const { forceValidate, isKeyBoardOpen, paymentMethod, showLoader } =
			this.state;
		const {
			booking,
			host,
			onPromoCodeInputChange,
			checkoutMetadata,
			setPaymentError,
			location,
			hsid,
			product,
		} = this.props as any;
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

		const checkoutScreenRedesignExperiment =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.CHECKOUT_SCREEN_REDESIGN_EXPERIMENT,
				hsid,
				true,
			) === VARIANTS.SHOW_NEW_CHECKOUT_SCREEN;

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
							checkoutScreenRedesignExperiment,
							!checkoutScreenRedesignExperiment,
						]}
					>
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
									height: '2.75rem',
								})
							}
							isKeyBoardOpen={isKeyBoardOpen}
						/>
						<BookingItineraryCard
							id={product?.id}
							onPromoCodeApply={this.handlePromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
							isCombo={false}
							showTimerStrip={false}
							containerRef={
								this
									.bookingContainerRef as MutableRefObject<HTMLDivElement | null>
							}
						/>
					</RenderOneOf>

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
						addBottomSpacing={!pricePayable}
						isCheckoutScreenExperiment={
							checkoutScreenRedesignExperiment
						}
					>
						<Conditional if={checkoutScreenRedesignExperiment}>
							<PromoCode
								id={product?.id}
								onPromoCodeApply={this.handlePromoCodeApply}
								onPromoCodeInputChange={onPromoCodeInputChange}
								isCombo={(this as any).isCombo}
							/>
						</Conditional>
					</BookingUserDetails>

					<Conditional if={pricePayable}>
						{this.getPaymentSection(true)}
					</Conditional>
					<Conditional if={checkoutScreenRedesignExperiment}>
						<CheckoutFootnote
							onCheckboxToggle={this.onCheckboxToggle}
							host={host}
							checkboxState={!this.state.userSubscribed}
							tourGroupId={product?.id}
						/>
					</Conditional>

					<Conditional if={!checkoutScreenRedesignExperiment}>
						<WhyHeadoutStrip
							// @ts-expect-error TS(2322): Type '{ placement: string; host: string | undefine... Remove this comment to see the full error message
							placement='bookingFlow'
							host={host}
							marginTopOverride={!pricePayable ? '-3rem' : ''}
						/>
						<ButtonContainer
							className={`checkout-confirm-container ${
								isKeyBoardOpen ? '' : 'fixed'
							}`}
						>
							<TotalPayable
								priceAsString={pricePayableAsString}
							/>
							{this.renderPaymentButton({
								isApplePaySelected,
								isGooglePaySelected,
								isPayPalSelected,
								callToAction,
								onClickCallback,
								bookingStatus,
							})}
						</ButtonContainer>
					</Conditional>
				</div>
			</div>
		);
	}
}

// @ts-expect-error TS(2345): Argument of type 'typeof SeatmapCheckout' is not a... Remove this comment to see the full error message
export default withCookies(withRouter(SeatmapCheckout));
