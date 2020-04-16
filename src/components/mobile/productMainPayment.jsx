import React from 'react';
import PropTypes from 'prop-types';
import PaymentCardComponent from './paymentCardComponent';
import BookingUtils from 'Utils/bookingUtils';
import ProductUtils from 'Utils/productUtils';
import Analytics from 'Utils/analytics';
import { validateBookingData } from 'Utils/validationUtils';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import CheckoutDetailsComponent from './checkoutDetailsComponent';
import { notify } from 'Components/core/common/notify';
import CashbackEligible from './cashbackEligible';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import ProductFooterButton from './productFooterButton';
import EmbedSvg from 'Components/core/common/embedSVG';
import ApplePay from 'Components/core/common/applePay';
import CancellationBadge from './cancellationBadge';
import WhyHeadoutStrip from './whyHeadoutStrip';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import Conditional from 'Components/core/common/conditional';
import { showCashbackInfoSection } from 'Utils/hostUtils';

class ProductMainPayment extends ProductMainCheckoutBase {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func.isRequired,
		onCardHolderNameChange: PropTypes.func.isRequired,
		onCardNumberChange: PropTypes.func.isRequired,
		onMonthChange: PropTypes.func.isRequired,
		onYearChange: PropTypes.func.isRequired,
		onCVVChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		makeBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		bookingFlowStage: PropTypes.string,
	};

	state = {
		forceValidate: false,
		showPaymentCard: true,
	};

	productPageSvg = require('Static/svg/product.svg');

	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticEvents();
		this.makeSettingsForSurvey(this.props);
	}

	onBookNowClick = () => {
		this.onMakeBooking(PAYMENT_METHOD.CARD);
	};

	onApplePayClick = () => {
		this.onMakeBooking(PAYMENT_METHOD.APPLE_PAY);
	};

	onFooterButtonClick = () => {
		const { showPaymentCard } = this.state;
		const { pricePayable } = this.getChildrenProps();

		if (pricePayable === 0 || showPaymentCard) {
			this.onBookNowClick();
		} else {
			this.onShowPayment();
		}
	};

	onMakeBooking = (paymentMethod = PAYMENT_METHOD.CARD) => {
		const { forceValidate } = this.state;
		if (forceValidate !== true) {
			this.setState({ forceValidate: true });
		}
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
			this.makeBooking(onStageChange, paymentMethod);
		} else {
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	onShowPayment = () => {
		this.setState({ showPaymentCard: true });
	};

	getChildrenProps = () => {
		const {
			currency,
			name,
			ticketDesc,
			pricePayable,
			pricePayableAsString,
			pricesWithSelections,
			promoCodeDiscount,
			profileType,
			walletCreditsUsed,
			cashbackAmount,
			cashbackAmountAsString,
			extraChargesList,
		} = this.getProcessedData();
		const checkoutDetailsProps = {
			name,
			ticketDesc,
			pricePayableAsString,
			pricesWithSelections,
			walletCreditsUsed,
			promoCodeDiscount,
			profileType,
			currency,
			extraChargesList,
		};
		return {
			profileType,
			pricePayable,
			pricePayableAsString,
			checkoutDetailsProps,
			cashbackAmount,
			cashbackAmountAsString,
		};
	};

	render() {
		const {
			booking,
			product,
			pricing,
			user,
			host,
			cookies,
			onMonthChange,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onYearChange,
			onAddressChange,
			paymentCard,
		} = this.props;
		const { showPaymentCard, forceValidate } = this.state;
		const bookingStatus = booking.getIn(['bookingResponse', 'status']);
		const {
			profileType,
			pricePayable,
			pricePayableAsString,
			checkoutDetailsProps,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getChildrenProps();

		let ctaText;

		if (pricePayable === 0 || showPaymentCard) {
			ctaText =
				bookingStatus !== BOOKING_STATUS.PENDING
					? strings.formatString(
							strings.PMP_CTA_CONFIRM,
							pricePayable > 0 ? pricePayableAsString : 'FREE',
					  )
					: strings.CMN_PROCESSING;
		} else {
			ctaText = strings.CMN_NEXT;
		}

		return (
			<div className='product-page-wrapper payment-page-wrapper'>
				<div className='checkout-details-component-wrapper'>
					<CheckoutDetailsComponent
						{...checkoutDetailsProps}
						condensed={showPaymentCard}
						onShowPayment={this.onShowPayment}
						totalGuests={BookingUtils.getTotalPassengersFromBooking(
							booking,
						)}
					/>
				</div>
				<Conditional
					if={
						cashbackAmountAsString &&
						cashbackAmount > 0 &&
						showCashbackInfoSection(cookies, host)
					}
				>
					<CashbackEligible
						user={user}
						cashbackAsString={cashbackAmountAsString}
					/>
				</Conditional>
				<div className='payment-fields-wrapper'>
					<Conditional if={pricePayable > 0}>
						<div className='payment-card-component-wrapper'>
							<ApplePay onApplePayClick={this.onApplePayClick} />
							<PaymentCardComponent
								booking={booking}
								pricing={pricing}
								onMonthChange={onMonthChange}
								onCVVChange={onCVVChange}
								onCardHolderNameChange={onCardHolderNameChange}
								onCardNumberChange={onCardNumberChange}
								onYearChange={onYearChange}
								onAddressChange={onAddressChange}
								paymentCard={paymentCard}
								forceValidate={forceValidate}
								onShowPayment={this.onShowPayment}
								profileType={profileType}
							/>
						</div>
					</Conditional>
					<div className='secure-ssl-text'>
						<EmbedSvg path={this.productPageSvg} symbolID='lock' />
						<LSpan>{strings.PMP_TRUST_ENCRYPTION}</LSpan>
					</div>
					<div className='secure-code-svg'>
						<EmbedSvg
							path={this.productPageSvg}
							symbolID='secure-code'
						/>
					</div>
					<CancellationBadge product={product} />
					<WhyHeadoutStrip placement='bookingFlow' host={host} />
				</div>
				<ProductFooterButton
					className={
						bookingStatus !== BOOKING_STATUS.PENDING
							? 'available'
							: 'not-available'
					}
					text={ctaText}
					onClick={this.onFooterButtonClick}
				/>
			</div>
		);
	}

	sendAnalyticEvents() {
		// do not call super here
		const { product, booking } = this.props;
		const productProperties = ProductUtils.getProductPropertiesForAnalytics(
			product,
		);
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const checkoutProperties = {
			tourId: selectedTourId,
			itineraryDateTime: `${selectedDate} ${selectedTime}`,
		};

		Analytics.sendPageView({
			pageType: Analytics.PageTypes.PAYMENT_SCREEN,
			properties: Object.assign(productProperties, checkoutProperties),
		});
	}
}

export default ProductMainPayment;
