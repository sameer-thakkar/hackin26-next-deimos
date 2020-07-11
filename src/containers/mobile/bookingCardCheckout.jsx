import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import {
	BookingCardCheckout as BookingCardCheckoutBase,
	mapDispatchToProps,
	mapStateToProps,
} from '../common/bookingCardCheckout';
import { getPriceBreakup } from 'Utils/breakupUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

class BookingCardCheckout extends BookingCardCheckoutBase {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		breakup: PropTypes.object,
		fetchingStatus: PropTypes.bool,
		onFetchBreakup: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { booking, pricing, fetchingStatus, onFetchBreakup } = this.props;
		if (!fetchingStatus) {
			onFetchBreakup({ id: booking.get('id'), booking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const {
			booking: nextBooking,
			pricing: nextPricing,
			fetchingStatus,
			onFetchBreakup,
		} = this.props;
		if (
			this.hasUserChanged(prevProps) ||
			this.hasCustomerCountChanged(prevProps) ||
			this.shallApplyPromoCode(this.props)
		) {
			if (!fetchingStatus) {
				onFetchBreakup({
					id: nextBooking.get('id'),
					booking: nextBooking,
					pricing: nextPricing,
				});
			}
		}
	}

	render() {
		const { breakup, host } = this.props;
		const priceBreakup = getPriceBreakup(breakup);

		// waiting for breakup API response
		// TODO: can we have a similar loader here?
		if (!priceBreakup) return null;

		const {
			// Data from breakup
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			discountAsString,
			walletCreditsUsed,
			walletCreditsAsString,
		} = this.getBreakupInfo();

		return (
			<div className='breakup-information'>
				{this.getExtraChargesHTML()}
				{promoCodeDiscount ? (
					<div className='breakup-item'>
						<LSpan className='breakup-item-left'>
							{isNonHeadoutWhitelabel({ host })
								? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
								: strings.CMN_HEADOUT_DISCOUNT}
						</LSpan>
						<span className='breakup-item-right'>
							– &nbsp;{discountAsString}
						</span>
					</div>
				) : null}
				{walletCreditsUsed ? (
					<div className='breakup-item'>
						<LSpan className='breakup-item-left'>
							{strings.CMN_HEADOUT_WALLET}
						</LSpan>
						<span className='breakup-item-right'>
							– &nbsp;{walletCreditsAsString}
						</span>
					</div>
				) : null}
				<div className='breakup-divider' />
				{conversionString ? (
					<div>
						<div className='breakup-item'>
							<LSpan className='breakup-item-left'>
								{strings.CP_TOTAL}
							</LSpan>
							<span className='breakup-item-right'>
								{priceAsString}
							</span>
						</div>
						<div className='breakup-item total'>
							<LSpan className='breakup-item-left'>
								{billableCurrency
									? strings.formatString(
											strings.CP_TOTAL_IN_CURRENCY,
											billableCurrency.get('symbol'),
									  )
									: null}
							</LSpan>
							<span className='breakup-item-right'>
								{billablePriceAsString}
							</span>
						</div>
					</div>
				) : (
					<div className='breakup-item total'>
						<LSpan className='breakup-item-left'>
							{strings.CP_TOTAL}
						</LSpan>
						<span className='breakup-item-right'>
							{priceAsString}
						</span>
					</div>
				)}
			</div>
		);
	}
}

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BookingCardCheckout),
);
