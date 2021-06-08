import React from 'react';
import cookie from 'nookies';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import BookingSummaryCard from './bookingSummaryCard';
import {
	getBreakup,
	getPricePayable,
	getRetailPriceInUSD,
	getPricePayableBreakup,
} from 'Utils/breakupUtils';
import { validateBookingData } from 'Utils/bookingValidationUtils';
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
import BookingUserDetails from './bookingUserDetails';
import Button from '../common/button';
import WhyHeadoutStrip from './whyHeadoutStrip';
import {
	getPeopleSelections,
	getPriceProfile,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import { sendVariableToDataLayer } from 'Utils/analytics';
import CheckoutInformationalBanner from '../common/informationalBanner';
import { getCheckoutInfoBannerType } from 'Utils/checkoutScreenUtils';
import {
	bookingFlowReplace,
	getBookButtonText,
	getExperienceDurationInHrs,
	getExperiencePolicyInfo,
	getMinAgeForTickets,
	isInfoRequiredForAllPax,
} from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import {
	getCancellationIfFlexiCancellationProduct,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';
import { fromJS } from 'immutable';

class ProductMainCheckout extends ProductMainCheckoutBase {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		onUserDetailsChange: PropTypes.func.isRequired,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		makeBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		fetchUserDetails: PropTypes.func.isRequired,
		clearThunkError: PropTypes.func,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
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
	};

	componentDidMount() {
		super.componentDidMount();
		const {
			booking,
			pricing,
			product,
			user,
			cookies: cookiesFromProps,
			onFetchBreakup,
			fetchUserDetails,
		} = this.props;
		const { id } = booking;

		// Flexi cancellation experiment
		const updatedHsid =
			cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		this.showFlexiCancellation = showFlexiCancellationIfExists(
			product,
			fromJS({
				[COOKIE.SANDBOX_ID]: updatedHsid,
			}),
		);

		onFetchBreakup({ id, booking, pricing });
		if (!user) {
			fetchUserDetails({ cookiesFromProps });
		}
		window.addEventListener('resize', this.handleResize);

		const paxSelections = getPeopleSelections(booking);

		if (isBroadwayShow(id) && paxSelections[0].number % 2 === 1) {
			bookingFlowReplace({ id });
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			booking,
			paymentCard,
			paymentMethodsInfo,
			customPaymentFieldValues,
			cookies: cookiesFromProps,
			product,
		} = this.props;
		const {
			isBookingDetailsError,
			windowWidth,
			windowHeight,
			checkoutStarted,
			paymentMethod,
		} = this.state;
		const { booking: prevBooking } = prevProps;
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		const breakup = getBreakup(booking);
		const prevBreakup = getBreakup(prevProps.booking);
		if (breakup !== prevBreakup) {
			this.sendCheckoutStartedEvent();
		}
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paymentMethodsInfo,
			customPaymentFieldValues,
		});
		if (breakup) {
			if (breakup !== getBreakup(prevBooking)) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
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

		// Flexi cancellation experiment
		const updatedHsid =
			cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		if (
			prevProps.cookies.get(COOKIE.SANDBOX_ID) !== updatedHsid &&
			this.showFlexiCancellation === undefined
		) {
			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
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

	getBookingStatus = booking => booking.getIn(['bookingResponse', 'status']);

	onMakeBooking = () => {
		const {
			booking,
			paymentCard,
			onStageChange,
			paymentMethodsInfo,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod } = this.state;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const { maxNumber } = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			maxNumber,
			paymentMethodsInfo,
			customPaymentFieldValues,
		});
		if (bookingDataValidity.isValid) {
			this.sendBookButtonClickedEvent();
			this.makeBooking(onStageChange);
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
			? strings.CP_ADD_DETAILS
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
		const {
			booking,
			host,
			id,
			onPromoCodeInputChange,
			product,
			pricing,
			productTags,
		} = this.props;
		const {
			isKeyBoardOpen,
			isErrorCardShown,
			paymentMethod,
			showBookButton,
		} = this.state;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const breakup = getBreakup(booking);
		const priceProfile = getPriceProfile(pricing, booking);
		const finalProfilePersons = priceProfile.get('persons');
		const { minAge, isTicketRequiredForMinAge } =
			getMinAgeForTickets(id, finalProfilePersons) ?? {};

		if (!selectedDate || !selectedTime || !selectedTourId) {
			return <PageLoader />;
		}
		const pricePayableBreakup = getPricePayableBreakup(breakup);
		const { pricePayable, profileType } = this.getProcessedData();
		const { callToAction, onClickCallback } = this.getButtonAction();
		const bookingStatus = this.getBookingStatus(booking);
		const { cancellationPolicy } = product;
		const selectedVariantCancellationPolicy =
			cancellationPolicy && cancellationPolicy.get(`${selectedTourId}`)
				? cancellationPolicy.get(`${selectedTourId}`)
				: null;

		const experiencePolicyInfo = getExperiencePolicyInfo(
			pricing,
			booking,
			product,
			true,
		);
		let detailedCancellationPolicy;

		if (
			!experiencePolicyInfo.isStrictBookingPolicy &&
			typeof experiencePolicyInfo.amendableUntil === 'object' &&
			experiencePolicyInfo.isStrictBookingPolicy !== null
		) {
			const {
				date,
				time,
				month,
				year,
			} = experiencePolicyInfo.amendableUntil;
			detailedCancellationPolicy = strings.formatString(
				strings.FREE_CANCELLATION_BANNER
					.CANCELLATION_UNTIL_X_DATE_Y_TIME,
				time,
				date,
				month,
				year,
			);
		}

		detailedCancellationPolicy =
			getCancellationIfFlexiCancellationProduct(
				this.showFlexiCancellation,
			) ?? detailedCancellationPolicy;

		const experienceDuration = getExperienceDurationInHrs(
			selectedTourId,
			pricing,
		);
		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
			>
				<div className='checkout-page-container'>
					{this.showFlexiCancellation === undefined ||
					this.showFlexiCancellation ? (
						<CheckoutInformationalBanner
							selectedVariantCancellationPolicy={
								selectedVariantCancellationPolicy
							}
							booking={booking}
							type={getCheckoutInfoBannerType({ productTags })}
						/>
					) : null}
					<BookingSummaryCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
					<BookingUserDetails profileType={profileType} />
					<Conditional if={pricePayable}>
						{this.getPaymentSection()}
					</Conditional>
					<SelectionAndCheckoutFaqs
						id={id}
						checkoutPageData={{
							cancellationPolicy:
								detailedCancellationPolicy ?? null,
							bookingFee:
								pricePayableBreakup?.getIn([3, 'name']) ===
									'Fees' &&
								pricePayableBreakup?.getIn([3, 'value']) > 0,
							minAge,
							isTicketRequiredForMinAge,
							isFixedDuration: !!experienceDuration,
							experienceDuration,
							isInfoRequiredForAllPax: isInfoRequiredForAllPax(
								booking,
							),
						}}
					/>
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
								onClick={onClickCallback}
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
