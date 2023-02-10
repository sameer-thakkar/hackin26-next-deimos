/* Packages */
import React from 'react';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import BookingSummaryCard from './bookingSummaryCard';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import PageLoader from 'Components/common/pageLoader';
import { notify } from 'Components/common/notify';
import ContextualErrorCard from './contextualErrorCard';
import BookingUserDetails from 'Containers/mobile/customFields';
import Button from 'Components/common/button';
import WhyHeadoutStrip from './whyHeadoutStrip';
import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import GooglePayButton from 'Components/common/googlePayButton';
import ApplePayButton from 'Components/common/applePayButton';
import PayPalButton from 'Components/common/payPalButton';
import RenderOneOf from 'Components/common/renderOneOf';
import Timer from 'Components/common/timer';

/* Utils */
import {
	getBreakupObject,
	getHeadoutDiscountPercentage,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import {
	getUpdatedUserFieldCount,
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import { getPrimaryUserTraitsFromBooking } from 'Utils/bookingUtils';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookButtonText,
} from 'Utils/bookingFlowUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';
import { hasComboVariants } from 'Utils/productUtils';
import { identifyCardProvider } from 'Utils/paymentUtils';
import { debounce } from 'Utils/gen';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import { read, remove } from 'Utils/sessionStoreUtil';

/* Constants */
import { strings } from 'Constants/strings';
import {
	BOOKING_STATUS,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
	RESERVATION_SESSION_STORAGE_KEY,
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	EXPRESS_CHECKOUT_OPTIONS,
} from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Higher Order Components */
import enhanceWithThunkErrors from 'HOC/thunkErrorEnhancer';
import {
	getSelectPageURL,
	isReservationFlow,
	isReservedSessionExpired,
} from 'Utils/reserveUtils';
import GenericDrawer from 'Containers/mobile/genericDrawer';
import colors from 'Static/typography/colors';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { getSeatNumbers } from 'Utils/checkoutUtils';

const ButtonContainer = styled.div`
	display: flex;
	width: 100%;
	bottom: 0;
	background: #fff;
	z-index: 999;
	padding: 1.2rem 2.4rem;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
`;

const ReleaseModalWrapper = styled.div`
	padding: 2.4rem;
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.8rem;
		border-bottom: 1px solid ${colors.GREY.E2};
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

const ModalConfirmButton = styled.button`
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
		isSecondary ? colors.PURPS_LEVEL_10 : colors.PURPS};
	color: ${({ isSecondary }) => (isSecondary ? colors.PURPS : colors.WHITE)};
	border-radius: 8px;
	width: 100%;
	${({ isHalfWidth }) => isHalfWidth && 'max-width:384px;'}
`;

const TimerWrapper = styled.div`
	position: sticky;
	top: 56px;
	z-index: 99;
`;
class ProductMainCheckout extends ProductMainCheckoutBase {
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
		makeBooking: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		fetchUserDetails: PropTypes.func,
		clearThunkError: PropTypes.func,
		cookies: PropTypes.object,
		host: PropTypes.string,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		paymentMethodsInfo: PropTypes.array,
	};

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
	};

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

		onFetchBreakup({ id, booking, pricing });
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		if (!user) {
			fetchUserDetails({ cookies });
		}
		if (
			isReservationFlow(product) &&
			isReservedSessionExpired({
				product,
				booking,
			})
		) {
			this.setState({
				isReserveSessionExpired: true,
				showBookButton: false,
			});
		} else {
			this.setState({
				isReserveSessionExpired: isReservedSessionExpired({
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
			isBookingDetailsError,
			windowWidth,
			windowHeight,
			checkoutStarted,
			paymentMethod,
		} = this.state;
		const { paymentMethod: prevPaymentMethod } = prevState;
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
			customPaymentFieldValues: prevCustomPaymentFieldValues,
			paymentMethodsInfo: prevPaymentMethodsInfo,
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
		const { paxValidation, paxAvailability, tour } =
			this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paxValidation,
			paxAvailability,
			paymentMethodsInfo,
			customPaymentFieldValues,
			isCombo: this.isCombo,
			tour,
		});
		if (breakup) {
			if (breakup !== getBreakupObject(prevBooking)) {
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
					this.sendCheckoutStartedEvent();
				});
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
			this.isCombo,
		);
		const { id } = booking;
		const cartValue = getRetailPriceInUSD(breakup);
		const { updatedUserCount } = getUpdatedUserFieldCount({
			booking,
			prevBooking,
			isCombo: this.isCombo,
		});
		if (userFieldsValidity.isValid && updatedUserCount > 0) {
			const { name, email, phone } = getPrimaryUserTraitsFromBooking({
				booking,
				isCombo: this.isCombo,
			});
			trackEvent({
				eventName: 'Checkout Customer All Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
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
		if (paymentMethod === PAYMENT_METHOD.CARD) {
			const cardValidity = validateCardDetailsInBookingData(paymentCard);
			paymentDetailsValidity = cardValidity.isValid;
		} else if (paymentMethod) {
			const customFields = paymentMethodsInfo?.find(
				({ paymentMethod: method }) => method === paymentMethod,
			)?.customFields;
			didPaymentDetailsUpdate =
				paymentMethod !== prevPaymentMethod ||
				prevCustomPaymentFieldValues !== customPaymentFieldValues;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity && didPaymentDetailsUpdate) {
			this.debouncedTrackPaymentDetailsAdded({
				pricing,
				id,
				cartValue,
				paymentMethod,
				paymentCard,
			});
		}
	}

	debouncedTrackPaymentDetailsAdded = debounce(
		({ pricing, id, cartValue, paymentMethod, paymentCard }) => {
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				...(paymentMethod === PAYMENT_METHOD.CARD && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
			});
		},
		500,
	);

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

	onMakeBooking = () => {
		const {
			booking,
			paymentCard,
			onStageChange,
			paymentMethodsInfo,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod } = this.state;
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const {
			billableCurrency,
			paxValidation,
			paxAvailability,
			tour,
			billablePrice,
		} = this.getProcessedData();
		const { code } = billableCurrency;
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paxValidation,
			paxAvailability,
			paymentMethodsInfo,
			customPaymentFieldValues,
			isCombo: this.isCombo,
			tour,
		});
		this.sendBookButtonClickedEvent({
			isValid: bookingDataValidity.isValid,
		});
		if (!paymentMethod && finalPrice > 0) {
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			return;
		}
		if (bookingDataValidity.isValid) {
			if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
				this.makeApplePayBooking({
					totalAmount: finalPrice,
					currencyCode: code,
					callback: (onSuccess, onFailure, applePayInfo) =>
						this.makeBooking(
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
						this.makeBooking(
							() => {
								onSuccess();
								onStageChange();
							},
							onFailure,
							gPayInfo,
						),
				});
			} else {
				this.makeBooking(onStageChange);
			}
		} else {
			// scroll to first error input field
			const firstError = document.querySelectorAll('.input-error');

			if (firstError.length) {
				firstError[0].focus();
				firstError[0].scrollIntoView({
					behavior: 'smooth',
					block: 'center',
					inline: 'nearest',
				});
			}
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	onClickBook = () => {
		const { isBookNowClicked } = this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
					forceValidate: true,
				},
				() => {
					this.onMakeBooking();
				},
			);
		}
	};

	getButtonText = () =>
		getBookButtonText(
			this.props.paymentMethodsInfo,
			this.state.paymentMethod,
		) || strings.CPCB_CONFIRM_N_PAY;

	getButtonAction = () => ({
		callToAction: this.state.isBookingDetailsError
			? strings.CPCB_CONFIRM_N_PAY
			: this.getButtonText(),
		onClickCallback: this.onClickBook,
	});

	/* Error handling HOC calls this function */
	handleThunkError = error => {
		if (error === THUNK_ERROR_CODES.INVENTORY_EXPIRED) {
			this.setState({ isErrorCardShown: true });
			window.document.body.className +=
				window.document.body.className === ''
					? 'overflow-hidden'
					: ' overflow-hidden';
			this.props.clearThunkError(THUNK_ERROR_TYPES.CHECKOUT_PAGE);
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
			onTimeChange,
			onPeopleChange,
			onTourChange,
			onVariantChange,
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
		router.push(getSelectPageURL(id));
	};
	render() {
		const {
			lang,
			booking,
			host,
			product,
			onPromoCodeInputChange,
			domainConfig,
			children,
		} = this.props;
		const { id } = product;
		const { selectedVariantId } = booking;
		const {
			isKeyBoardOpen,
			isErrorCardShown,
			paymentMethod,
			showBookButton,
			forceValidate,
			isReserveSessionExpired,
		} = this.state;

		const { selectedDate, selectedTime, selectedTourId } = booking;
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		if (
			!this.isCombo &&
			(!selectedDate || !selectedTime || !selectedTourId)
		) {
			return <PageLoader />;
		}
		const { pricePayable, profileType } = this.getProcessedData();
		const { onClickCallback } = this.getButtonAction();
		let { callToAction } = this.getButtonAction();
		const bookingStatus = this.getBookingStatus(booking);
		const isApplePaySelected = paymentMethod === PAYMENT_METHOD.APPLE_PAY;
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		const isPayPalSelected = paymentMethod === PAYMENT_METHOD.PAYPAL;
		const isGooglePaySelected = paymentMethod === PAYMENT_METHOD.GOOGLE_PAY;
		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
			>
				{children}
				<div className='checkout-page-container'>
					<Conditional
						if={
							isReservationFlow(product) &&
							!!savedSessions &&
							!isReserveSessionExpired
						}
					>
						<TimerWrapper>
							<Timer
								expiryTime={
									new Date(
										savedSessions?.[id]?.[
											selectedVariantId
										].reserveSessionExpiry,
									)
								}
								text={
									strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT
								}
								onTimeOver={() => {
									this.setState({
										isReserveSessionExpired: true,
										showBookButton: false,
									});
								}}
							></Timer>
						</TimerWrapper>
					</Conditional>
					<Conditional
						if={
							isReservationFlow(product) &&
							isReserveSessionExpired
						}
					>
						<GenericDrawer
							content={
								<>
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
							analytics={{
								flowType: ANALYTICS_FLOW_TYPE.RESERVE,
								tgid: product.id,
								type: 'Broadway Confirm Selection Drawer',
								[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
							}}
							onDismiss={this.dismissTimeoutModal}
						/>
					</Conditional>
					<Conditional if={!isApplePaySelected}>
						<PaymentFailureModal bookingStatus={bookingStatus} />
					</Conditional>
					<BookingSummaryCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
						isCombo={this.isCombo}
						isStickyVariant={!this.isCombo}
						seatNumbers={getSeatNumbers(
							savedSessions,
							id,
							selectedVariantId,
						)}
					/>
					<BookingUserDetails
						profileType={profileType}
						isCombo={this.isCombo}
						forceValidate={forceValidate}
					/>
					<Conditional if={pricePayable}>
						{this.getPaymentSection()}
					</Conditional>
					<WhyHeadoutStrip placement='bookingFlow' host={host} />
					<Conditional if={showBookButton}>
						<ButtonContainer
							isApplePaySelected={isApplePaySelected}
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
					</Conditional>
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
				</div>
			</div>
		);
	}
}

export default withCookies(
	withRouter(
		enhanceWithThunkErrors(
			ProductMainCheckout,
			THUNK_ERROR_TYPES.CHECKOUT_PAGE,
		),
	),
);
