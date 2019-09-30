import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import {
	BookingCardCheckout as BookingCardCheckoutBase,
	mapDispatchToProps,
	mapStateToProps,
} from '../common/bookingCardCheckout';
import BookingUtils from 'Utils/bookingUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import { getPriceBreakup } from 'Utils/breakupUtils';
import { showCashbackInfoSection } from 'Utils/bookingFlowUtils';
import ProductUtils from 'Utils/productUtils';
import Rating from 'Components/common/rating';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';

class BookingCardCheckout extends BookingCardCheckoutBase {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		onEditClick: PropTypes.func.isRequired,
		bookingStatus: PropTypes.string,
		onBookNowClick: PropTypes.func.isRequired,
		breakup: PropTypes.object,
		fetchingStatus: PropTypes.bool,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		bookButtonLockStatus: PropTypes.bool.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	productPageSvg = require('Static/svg/product.svg');

	componentDidMount() {
		const {
			booking,
			pricing,
			fetchingStatus,
			onFetchSeatmapBreakup,
		} = this.props;
		if (!fetchingStatus) {
			onFetchSeatmapBreakup({ id: booking.get('id'), booking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const {
			booking,
			pricing,
			fetchingStatus,
			onFetchSeatmapBreakup,
		} = this.props;
		if (
			this.hasUserChanged(prevProps) ||
			this.hasCustomerCountChanged(prevProps) ||
			this.shallApplyPromoCode(this.props)
		) {
			if (!fetchingStatus) {
				onFetchSeatmapBreakup({
					id: booking.get('id'),
					booking,
					pricing,
				});
			}
		}
	}

	getBookingCardInfo = () => {
		const { product, pricing, booking } = this.props;
		const { name, averageRating: avgRating } = product;

		const address = ProductUtils.getAddressAsString(product);
		const slotDesc = SeatmapUtils.getSlotDescription(booking, pricing);
		const ticketDesc = SeatmapUtils.getTicketDescription(booking, pricing);
		const scheduleInfo = BookingUtils.getScheduleInfo(booking, pricing);
		const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
		const pricesWithSelections = SeatmapUtils.getPricesWithSelections(
			booking,
		);
		const { type: profileType } = priceProfile;

		return {
			name,
			address,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			pricesWithSelections,
			profileType,
			avgRating,
		};
	};

	render() {
		const {
			breakup,
			user,
			onEditClick,
			bookingStatus,
			onBookNowClick,
			cookies,
			bookButtonLockStatus,
			host,
		} = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		if (!priceBreakup) return null;
		const {
			name,
			address,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			avgRating,
			profileType,
			pricesWithSelections,
		} = this.getBookingCardInfo();
		const {
			// Data from breakup
			priceAsString,
			currency,
			billableCurency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			discountAsString,
			cashbackAmount,
			cashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
		} = this.getBreakupInfo();
		const { usingCoupon } = breakup;
		const cashbackText = `${cashbackAsString} ${strings.CP_BREAKUP_SECTION_TYPES.CASHBACK}`;
		const tooltipText = user ? (
			<div className='product-page-tooltip'>
				<LSpan>
					{strings.formatString(
						strings.BBC_CASHBACK_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
			</div>
		) : (
			<div>
				<LSpan>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
				<LoginWrapper user={user} />
			</div>
		);
		return (
			<div className='booking-card booking-card-checkout'>
				<div className='booking-card-pitch'>
					<BestPriceGuaranteed />
				</div>
				<div className='booking-card-main'>
					<div className='booking-card-product-info'>
						<h2 className='product-title'>{name}</h2>
						<div className='product-cta'>
							<Conditional if={avgRating}>
								<Rating value={avgRating} />
							</Conditional>
						</div>
						<div className='info-item'>
							{this.getLocationSvg()}
							<span>{address}</span>
						</div>
						<div className='info-item'>
							{this.getCalendarSvg()}
							<span>{slotDesc}</span>
						</div>
						<div
							className='info-item highlighted'
							onClick={onEditClick}
						>
							{this.getTicketSvg()}
							<span className='description'>
								{ticketDesc.split('\n').map((i, index) => (
									<div key={index}>{i}</div>
								))}
							</span>
							<LSpan className='edit-button'>
								{strings.CMN_EDIT}
							</LSpan>
						</div>
						<div className='info-item small'>
							<span>{scheduleInfo}</span>
						</div>
						<div className='breakup-wrapper'>
							{this.getBreakupItems(
								profileType,
								pricesWithSelections,
								currency,
							).map((breakupItem, index) => {
								const {
									left,
									center,
									right,
									bottom,
								} = breakupItem;
								return (
									<div
										className='breakup-item-wrapper'
										key={index}
									>
										<div className='breakup-item'>
											<span className='breakup-item-left'>
												{left}
											</span>
											<Conditional if={center}>
												<span className='breakup-item-center'>
													{center}
												</span>
											</Conditional>
											<span className='breakup-item-right'>
												{right}
											</span>
										</div>
										<Conditional if={bottom}>
											<div className='breakup-item-description'>
												<span className='breakup-item-bottom'>
													{bottom}
												</span>
											</div>
										</Conditional>
									</div>
								);
							})}
							{this.getExtraChargesHTML()}
							<Conditional if={usingCoupon}>
								<div key='promo-code' className='breakup-item'>
									<LSpan className='breakup-item-left'>
										{strings.CMN_PROMO_CODE}
									</LSpan>
									<span className='breakup-item-right'>
										– &nbsp;{discountAsString}
									</span>
								</div>
							</Conditional>
							<Conditional if={walletCreditsUsed}>
								<div key='wallet' className='breakup-item'>
									<LSpan className='breakup-item-left'>
										{strings.CMN_HEADOUT_WALLET}
									</LSpan>
									<span className='breakup-item-right'>
										– &nbsp;{walletCreditsAsString}
									</span>
								</div>
							</Conditional>
							<hr className='breakup-divider' />
							{conversionString ? (
								<div>
									<div key='total' className='breakup-item'>
										<LSpan className='breakup-item-left'>
											{strings.CP_TOTAL}
										</LSpan>
										<span className='breakup-item-right'>
											{priceAsString}
										</span>
									</div>
									<div
										key='total-billable'
										className='breakup-item total'
									>
										<LSpan className='breakup-item-left'>
											{strings.formatString(
												strings.CP_TOTAL_IN_CURRENCY,
												billableCurency
													? billableCurency.get(
															'symbol',
													  )
													: '',
											)}
										</LSpan>
										<span className='breakup-item-right'>
											{billablePriceAsString}
										</span>
									</div>
								</div>
							) : (
								<div key='total' className='breakup-item total'>
									<LSpan className='breakup-item-left'>
										{strings.CP_TOTAL}
									</LSpan>
									<span className='breakup-item-right'>
										{priceAsString}
									</span>
								</div>
							)}
							<Conditional if={promoCodeDiscount}>
								<div className='discount-cta'>
									<span>
										Yay, you saved {discountAsString}
									</span>
								</div>
							</Conditional>
						</div>
					</div>
				</div>
				<div className='booking-card-bottom'>
					<CheckoutBookButton
						className='product-checkout-button'
						bookingStatus={bookingStatus}
						onBookNowClick={onBookNowClick}
						bookButtonLockStatus={bookButtonLockStatus}
					/>
				</div>
				<Conditional
					if={
						cashbackAmount && showCashbackInfoSection(cookies, host)
					}
				>
					<div className='cashback-info-section'>
						<span>
							<BreakupItemTooltip
								text={cashbackText}
								tooltipHTML={tooltipText}
								position='tr'
								triggerCondition='HOVER'
								walletIcon={true}
							/>
						</span>
					</div>
				</Conditional>
			</div>
		);
	}
}

export default withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingCardCheckout),
	),
);
