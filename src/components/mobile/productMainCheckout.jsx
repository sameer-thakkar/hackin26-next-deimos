import React from 'react';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
import EnvUtils from 'Utils/envUtils';
import BookingSummaryCard from './bookingSummaryCard';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import { validateBookingData } from 'Utils/validationUtils';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import PageLoader from 'Components/core/common/pageLoader';
import { notify } from 'Components/core/common/notify';
import { strings } from 'Constants/strings';
/* Constants */
import {
	BOOKING_STATUS,
	PAYMENT_METHOD,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
/* HOCs */
import enhanceWithThunkErrors from 'Containers/common/thunkErrorEnhancer';
/* Components */
import ContextualErrorCard from './contextualErrorCard';
import BookingUserDetails from './bookingUserDetails';
import BookingPaymentDetails from './bookingPaymentDetails';
import Button from 'Components/core/common/button';
/* Utils */
import WhyHeadoutStrip from './whyHeadoutStrip';
import BookingUtils from 'Utils/bookingUtils';
import { browserHistory } from 'react-router';
import CancellationUptoBanner from 'Components/common/cancellationUptoBanner';

if (!EnvUtils.isServer()) {
	require('Less/mobile/product-main-checkout.less');
	require('Less/mobile/product-checkout-page.less');
	require('Less/mobile/checkout-screen.less');
}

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
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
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
	};

	componentDidMount() {
		super.componentDidMount();
		const {
			booking,
			pricing,
			user,
			cookies,
			onFetchBreakup,
			fetchUserDetails,
		} = this.props;
		const { id } = booking;
		onFetchBreakup({ id, booking, pricing });
		if (!user) {
			fetchUserDetails({ cookies });
		}
		window.addEventListener('resize', this.handleResize);

		const paxSelections = BookingUtils.getPeopleSelections(booking);

		if (
			BookingUtils.isBroadwayShow(id) &&
			paxSelections[0].number % 2 === 1
		) {
			browserHistory.replace(`/book/${id}`);
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const { booking, paymentCard } = this.props;
		const { isBookingDetailsError, windowWidth, windowHeight } = this.state;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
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
		this.checkAndEnableAbandonmentTracker(this.props);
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

	onPaymentMethodSelected = paymentMethod => {
		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			this.onMakeBooking(paymentMethod);
		}
	};

	getBookingStatus = booking => booking.getIn(['bookingResponse', 'status']);

	onMakeBooking = (paymentMethod = PAYMENT_METHOD.CARD) => {
		const { booking, paymentCard, onStageChange } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const { maxNumber } = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			maxNumber,
		});
		if (bookingDataValidity.isValid) {
			this.sendAnalyticEvents();
			this.makeBooking(onStageChange, paymentMethod);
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
				},
				() => {
					this.onMakeBooking(PAYMENT_METHOD.CARD);
				},
			);
		}
	};

	getButtonAction = () => ({
		callToAction: this.state.isBookingDetailsError
			? strings.CP_ADD_DETAILS
			: strings.CPCB_CONFIRM_N_PAY,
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
		const { booking, host, onPromoCodeInputChange, product } = this.props;
		const { isKeyBoardOpen, isErrorCardShown } = this.state;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return <PageLoader />;
		}
		const { pricePayable, profileType } = this.getProcessedData();
		const { callToAction, onClickCallback } = this.getButtonAction();
		const bookingStatus = this.getBookingStatus(booking);
		const { cancellationPolicy } = product;
		const selectedVariantCancellationPolicy =
			cancellationPolicy && cancellationPolicy.get(`${selectedTourId}`)
				? cancellationPolicy.get(`${selectedTourId}`)
				: null;
		return (
			<div
				className={`product-page-wrapper ${
					isKeyBoardOpen ? '' : 'product-checkout-wrapper'
				}`}
			>
				<div className='checkout-page-container'>
					<CancellationUptoBanner
						selectedVariantCancellationPolicy={
							selectedVariantCancellationPolicy
						}
					/>
					<BookingSummaryCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
					<BookingUserDetails profileType={profileType} />
					{pricePayable ? (
						<BookingPaymentDetails
							onPaymentMethodSelected={
								this.onPaymentMethodSelected
							}
							profileType={profileType}
							host={host}
							checkboxState={this.state.userSubscribed}
							onCheckboxToggle={this.onCheckboxToggle}
						/>
					) : (
						<p id='payment-details-title' />
					)}
					<WhyHeadoutStrip placement='bookingFlow' host={host} />
					<div
						className={`checkout-confirm-container ${
							isKeyBoardOpen ? '' : 'sticky'
						}`}
					>
						<Button
							primary
							disabled={bookingStatus === BOOKING_STATUS.PENDING}
							styleClassName='checkout-confirm-button'
							onClick={onClickCallback}
						>
							{callToAction}
						</Button>
					</div>
					{isErrorCardShown ? (
						<div className='full-page-error'>
							<ContextualErrorCard
								title={strings.CPPM_CONTEXT_ERROR_BOARD.title}
								description={
									strings.CPPM_CONTEXT_ERROR_BOARD.description
								}
								ctaText={
									strings.CPPM_CONTEXT_ERROR_BOARD.ctxtext
								}
								onClickCta={() => window.location.reload()}
								showCta={true}
							/>
						</div>
					) : null}
				</div>
				{/* this.getCheckoutSurveyModal() */}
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
