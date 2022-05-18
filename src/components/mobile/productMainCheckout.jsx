import React from 'react';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import BookingSummaryCard from './bookingSummaryCard';
import {
	getBreakupObject,
	getHeadoutDiscountPercentage,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import {
	checkIfUserFieldsUpdated,
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import PageLoader from '../common/pageLoader';
import { notify } from '../common/notify';
import { strings } from 'Constants/strings';
import {
	BOOKING_STATUS,
	COOKIE,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
import enhanceWithThunkErrors from 'HOC/thunkErrorEnhancer';
import ContextualErrorCard from './contextualErrorCard';
import BookingUserDetails from './customFields';
import Button from '../common/button';
import WhyHeadoutStrip from './whyHeadoutStrip';
import {
	getPeopleSelections,
	getPrimaryUserTraitsFromBooking,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookButtonText,
} from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';
import { hasComboVariants } from 'Utils/productUtils';
import { identifyCardProvider } from 'Utils/paymentUtils';
import { debounce } from 'Utils/gen';
import colors from 'Static/typography/colors';
import { ApplePaySvg } from 'Assets/svg/payment';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { initializeSmartLook } from 'Utils/smartLookUtils';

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
		initialWidth: window.innerWidth,
		initialHeight: window.innerHeight,
		windowWidth: window.innerWidth,
		windowHeight: window.innerHeight,
		isBookNowClicked: false,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
		userSubscribed: true,
		initialized: false,
	};

	componentDidMount() {
		super.componentDidMount();
		const {
			booking,
			pricing,
			cookies,
			user,
			onFetchBreakup,
			fetchUserDetails,
			product,
		} = this.props;
		const { id } = booking;

		onFetchBreakup({ id, booking, pricing });
		if (!user) {
			fetchUserDetails({ cookies });
		}
		window.addEventListener('resize', this.handleResize);

		const paxSelections = getPeopleSelections(booking);

		if (isBroadwayShow(id) && paxSelections[0].number % 2 === 1) {
			bookingFlowReplace({ id });
		}

		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});

		this.intializeExperiment();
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
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
		} = prevProps;
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const {
			paxValidation,
			paxAvailability,
			tour,
		} = this.getProcessedData();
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
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});

				const headoutDiscountPercentage = getHeadoutDiscountPercentage(
					booking,
				);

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
		const didUserFieldsUpdate = checkIfUserFieldsUpdated({
			booking,
			prevBooking,
			isCombo: this.isCombo,
		});
		if (userFieldsValidity.isValid && didUserFieldsUpdate) {
			const { name, email, phone } = getPrimaryUserTraitsFromBooking({
				booking,
				isCombo: this.isCombo,
			});
			trackEvent({
				eventName: 'Checkout Customer Details Added',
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
		const didPaymentDetailsUpdate = paymentCard !== prevPaymentCard;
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
		if (paymentDetailsValidity && didPaymentDetailsUpdate) {
			this.debouncedTrackPaymentDetailsAdded({
				pricing,
				id,
				cartValue,
				paymentMethod,
				paymentCard,
			});
		}

		this.intializeExperiment();
	}

	intializeExperiment() {
		const { isBot, hsid, cookies } = this.props;

		// Only proceed if not already initialized.
		if (this.state.initialized) {
			return;
		}
		// Do not proceed forward for bots or display traffic.
		if (isBot || cookies?.[COOKIE]?.IS_DISPLAY_TRAFFIC) {
			return;
		}
		const updatedHsid = hsid || cookies?.[COOKIE.SANDBOX_ID];
		const experimentName = 'PAYMENT_FAILURE_REVAMP';
		if (updatedHsid) {
			this.abTestingVariant =
				this.abTestingVariant ||
				getABTestingVariant(experimentName, {
					[COOKIE.SANDBOX_ID]: updatedHsid,
				});
			// Only proceed if A/B variant allows
			if (this.abTestingVariant === 'VISIBLE') {
				initializeSmartLook();
				this.setState({ initialized: true });
			}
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

	render() {
		const { booking, host, onPromoCodeInputChange } = this.props;
		const {
			isKeyBoardOpen,
			isErrorCardShown,
			paymentMethod,
			showBookButton,
			forceValidate,
		} = this.state;
		const { selectedDate, selectedTime, selectedTourId } = booking;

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
				<div className='checkout-page-container'>
					<Conditional
						if={
							paymentMethod === PAYMENT_METHOD.CARD &&
							this.state.initialized
						}
					>
						<PaymentFailureModal bookingStatus={bookingStatus} />
					</Conditional>
					<BookingSummaryCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
						isCombo={this.isCombo}
						isStickyVariant={!this.isCombo}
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
						<div
							className={`checkout-confirm-container ${
								isKeyBoardOpen ? '' : 'fixed'
							}`}
						>
							<Button
								primary
								disabled={
									bookingStatus === BOOKING_STATUS.PENDING
								}
								styleClassName='checkout-confirm-button'
								customStyle={customButtonStyle}
								onClick={onClickCallback}
								buttonSvg={buttonSvg}
							>
								{callToAction}
							</Button>
						</div>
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
