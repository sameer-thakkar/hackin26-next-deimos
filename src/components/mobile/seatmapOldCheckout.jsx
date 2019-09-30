import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import CustomFieldsContainer from 'Containers/common/customFieldsContainer';
import EnvUtils from 'Utils/envUtils';
import PromoCode from 'Components/common/promoCode';
import BookingUtils from 'Utils/bookingUtils';
import * as ValidationUtils from 'Utils/validationUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	SeatmapCheckout as SeatmapCheckoutBase,
} from 'Components/common/seatmapCheckout';
import CheckoutDetailsComponentSeatmap from './checkoutDetailsComponentSeatmap';
import { notify } from 'Utils/notify';
import { scrollTo } from 'Utils/scrollUtils';
import ProductFooterButton from './productFooterButton';
import TrustIcons from './trustIcons';
import Press from './press';
import CashbackEligible from './cashbackEligible';
import ConciergeComment from 'Components/common/conciergeComment';
import { strings } from 'Constants/strings';
import { showCashbackInfoSection } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/core/common/conditional';
import LoginWrapper from 'Components/common/loginWrapper';

if (!EnvUtils.isServer()) {
	require('Less/mobile/product-main-checkout.less');
	require('Less/mobile/product-checkout-page.less');
}

class SeatmapOldCheckout extends SeatmapCheckoutBase {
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
	};

	state = {
		forceValidate: false,
		showPaymentScreen: false,
		showPaymentCard: false,
	};

	componentDidMount() {
		this.sendAnalyticEvents();
	}

	componentDidUpdate() {
		this.setState({ showPaymentScreen: false, showPaymentCard: false });
	}

	onContinuePayClick = () => {
		const { booking, onStageChange } = this.props;
		const bookingDetailsValidity = ValidationUtils.validateBookingDetails(
			booking,
		);
		if (bookingDetailsValidity.isValid) {
			onStageChange();
		} else {
			notify.show(bookingDetailsValidity.error, 'error', 3000);
		}
	};

	getCheckoutScreen() {
		const {
			product,
			pricing,
			booking,
			onPromoCodeInputChange,
			user,
			cookies,
			host,
			onSetPromoCode,
		} = this.props;
		const { showPaymentCard, forceValidate } = this.state;
		const {
			currency,
			name,
			breakup,
			slotDesc,
			ticketDesc,
			pricesWithSelections,
			promoCodeDiscount,
			walletCreditsUsed,
			extraChargesList,
			pricePayableAsString,
			profileType,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getProcessedData();
		const checkoutDetailsProps = {
			name,
			breakup,
			slotDesc,
			ticketDesc,
			pricePayableAsString,
			pricesWithSelections,
			walletCreditsUsed,
			promoCodeDiscount,
			profileType,
			currency,
			extraChargesList,
		};

		return (
			<div className='product-page-wrapper product-checkout-wrapper'>
				<div className='product-page-center'>
					<div className='checkout-details-component-wrapper'>
						<CheckoutDetailsComponentSeatmap
							{...checkoutDetailsProps}
							booking={booking}
							pricing={pricing}
							condensed={showPaymentCard}
							onShowPayment={this.onShowPayment}
							totalGuests={BookingUtils.getTotalPassengersFromBooking(
								booking,
							)}
						/>
					</div>
					<PromoCode
						booking={booking}
						product={product}
						onSetPromoCode={onSetPromoCode}
						onPromoCodeApply={this.onPromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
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
					<Conditional
						if={cashbackAmountAsString && cashbackAmount > 0}
					>
						<LoginWrapper user={user} />
					</Conditional>
					<Conditional if={cashbackAmount <= 0}>
						<LoginWrapper user={user} />
					</Conditional>
					<div className='details-wrapper'>
						<CustomFieldsContainer forceValidate={forceValidate} />
						<ConciergeComment />
					</div>
					<ProductFooterButton
						text={strings.CP_CTA}
						onClick={() => scrollTo(this.onContinuePayClick)}
					/>
					<TrustIcons />
					<Press />
				</div>
			</div>
		);
	}
	render() {
		const { showPaymentScreen } = this.state;
		return <div key={showPaymentScreen}>{this.getCheckoutScreen()}</div>;
	}
}

export default withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(SeatmapOldCheckout),
);
