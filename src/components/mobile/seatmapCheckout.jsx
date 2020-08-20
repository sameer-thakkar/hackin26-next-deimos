import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { notify } from '../common/notify';
import BookingSummarySeatmapCard from './bookingSummarySeatmapCard';
import {
	BOOKING_STATUS,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
} from 'Constants/constants';
import {
	getBreakup,
	getPricePayable,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import { validateBookingData } from 'Utils/bookingValidationUtils';
import Button from '../common/button';
import BookingUserDetails from './bookingUserDetails';
import BookingPaymentDetails from './bookingPaymentDetails';
import { strings } from 'Constants/strings';
import WhyHeadoutStrip from './whyHeadoutStrip';
import { ProductMainCheckout } from '../common/productMainCheckout';
import { sendVariableToDataLayer } from 'Utils/analytics';
import CheckoutInformationalBanner from '../common/informationalBanner';

class SeatmapCheckout extends ProductMainCheckout {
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
		makeSeatmapBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		isBookingDetailsError: true,
		isKeyBoardOpen: false,
		initialWidth: window.innerWidth,
		initialHeight: window.innerHeight,
		windowWidth: window.innerWidth,
		windowHeight: window.innerHeight,
		checkoutStarted: false,
	};

	componentDidMount() {
		super.componentDidMount();
		const { booking, pricing, onFetchSeatmapBreakup } = this.props;
		const { id } = booking;
		onFetchSeatmapBreakup({ id, booking, pricing });
		window.addEventListener('resize', this.handleResize);
	}

	componentDidUpdate(prevProps, prevState) {
		const { booking, paymentCard } = this.props;
		const {
			windowWidth,
			windowHeight,
			checkoutStarted,
			isBookingDetailsError,
		} = this.state;
		const { booking: prevBooking } = prevProps;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
		if (breakup) {
			if (breakup !== getBreakup(prevBooking)) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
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
		this.onMakeBooking(paymentMethod);
	};

	getBookingStatus = booking => booking.getIn(['bookingResponse', 'status']);

	onMakeBooking = (paymentMethod = PAYMENT_METHOD.CARD) => {
		const { booking, paymentCard, onStageChange } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
		});
		if (bookingDataValidity.isValid) {
			this.makeSeatmapBooking(onStageChange, paymentMethod);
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
			? strings.CP_ADD_DETAILS
			: strings.CPCB_CONFIRM_N_PAY,
		onClickCallback: this.onClickBook,
	});

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
	}

	render() {
		const { isKeyBoardOpen } = this.state;
		const { booking, host, product } = this.props;
		const { pricePayable, profileType } = this.getProcessedData();
		const { callToAction, onClickCallback } = this.getButtonAction();
		const { selectedTourId } = booking;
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
				<div className='seatmap-checkout-page-container'>
					<CheckoutInformationalBanner
						selectedVariantCancellationPolicy={
							selectedVariantCancellationPolicy
						}
					/>
					<BookingSummarySeatmapCard
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={
							this.props.onPromoCodeInputChange
						}
					/>
					<BookingUserDetails
						isSeatMap={true}
						profileType={profileType}
					/>
					{pricePayable ? (
						<BookingPaymentDetails
							onPaymentMethodSelected={
								this.onPaymentMethodSelected
							}
							isSeatMap={true}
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
							isKeyBoardOpen ? '' : 'fixed'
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
				</div>
			</div>
		);
	}
}

export default withCookies(withRouter(SeatmapCheckout));
