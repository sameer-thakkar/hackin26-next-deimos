import React from 'react';
import PropTypes from 'prop-types';
import PaymentCardComponent from './paymentCardComponent';
import { BOOKING_STATUS } from 'Constants/constants';
import { validateBookingData } from 'Utils/validationUtils';
import { SeatmapCheckout as SeatmapCheckoutBase } from 'Components/common/seatmapCheckout';
import { notify } from 'Components/core/common/notify';
import CashbackEligible from './cashbackEligible';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import ProductFooterButton from './productFooterButton';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Conditional from 'Components/core/common/conditional';
import { showCashbackInfoSection } from 'Utils/hostUtils';

class SeatmapPayment extends SeatmapCheckoutBase {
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
		makeSeatmapBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		bookingFlowStage: PropTypes.string,
	};

	state = {
		forceValidate: false,
		showPaymentCard: true,
	};

	onBookNowClick = () => {
		const { forceValidate } = this.state;
		if (forceValidate !== true) {
			this.setState({ forceValidate: true });
		}
		const { booking, paymentCard, onStageChange } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
		});
		if (bookingDataValidity.isValid) {
			this.makeSeatmapBooking(onStageChange);
		} else {
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	onShowPayment = () => {
		this.setState({ showPaymentCard: true });
	};

	getChildrenProps = () => {
		const {
			pricePayable,
			pricePayableAsString,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getProcessedData();

		return {
			pricePayable,
			pricePayableAsString,
			cashbackAmount,
			cashbackAmountAsString,
		};
	};

	getPaymentScreen = () => {
		const {
			booking,
			pricing,
			onMonthChange,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onYearChange,
			paymentCard,
			user,
			cookies,
			host,
		} = this.props;
		const { showPaymentCard, forceValidate } = this.state;
		const bookingStatus = booking.getIn(['bookingResponse', 'status']);
		const {
			profileType,
			pricePayable,
			pricePayableAsString,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getChildrenProps();

		let ctaText;

		if (pricePayable === 0 || showPaymentCard) {
			ctaText =
				bookingStatus !== BOOKING_STATUS.PENDING
					? `${
							pricePayable > 0
								? strings.formatString(
										strings.PMPCMN_PAY_PRICE,
										pricePayableAsString,
								  )
								: strings.CMN_BOOK
					  }`
					: strings.CMN_PROCESSING;
		} else {
			ctaText = strings.CMN_NEXT;
		}

		return (
			<div className='product-page-wrapper payment-page-wrapper'>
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
					<div className='sub-header'>
						<LSpan>{strings.PMPCMN_PAYMENT_DETAILS}</LSpan>
					</div>
					<Conditional if={pricePayable > 0}>
						<div className='payment-card-component-wrapper'>
							<PaymentCardComponent
								booking={booking}
								pricing={pricing}
								profileType={profileType}
								onMonthChange={onMonthChange}
								onCVVChange={onCVVChange}
								onCardHolderNameChange={onCardHolderNameChange}
								onCardNumberChange={onCardNumberChange}
								onYearChange={onYearChange}
								paymentCard={paymentCard}
								forceValidate={forceValidate}
								onShowPayment={this.onShowPayment}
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
					<div className='headout-promise-wrapper'>
						<div className='headout-promise-svg'>
							<EmbedSvg
								path={this.productPageSvg}
								symbolID='hundred-percent'
							/>
						</div>
						<div className='headout-promise-text'>
							<div>
								<LSpan>
									{strings.PMP_HEADOUT_PROMISE.title}
								</LSpan>
							</div>
							<div>
								<LSpan>
									{strings.PMP_HEADOUT_PROMISE.description}
								</LSpan>
							</div>
						</div>
					</div>
				</div>
				<ProductFooterButton
					className={
						bookingStatus !== BOOKING_STATUS.PENDING
							? 'available'
							: 'not-available'
					}
					text={ctaText}
					onClick={
						pricePayable === 0 || showPaymentCard
							? this.onBookNowClick
							: this.onShowPayment
					}
				/>
			</div>
		);
	};

	productPageSvg = require('Static/svg/product.svg');

	render() {
		return <div key={true}>{this.getPaymentScreen()}</div>;
	}
}

export default SeatmapPayment;
