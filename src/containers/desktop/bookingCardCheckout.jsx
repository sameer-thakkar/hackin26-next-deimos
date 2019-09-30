import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { connect } from 'react-redux';
import { strings } from 'Constants/strings';
import {
	BookingCardCheckout as BookingCardCheckoutBase,
	mapDispatchToProps,
	mapStateToProps,
} from '../common/bookingCardCheckout';
import BookingUtils from 'Utils/bookingUtils';
import { getPriceBreakup } from 'Utils/breakupUtils';
import ProductUtils from 'Utils/productUtils';
import { showCashbackInfoSection } from 'Utils/bookingFlowUtils';
import Rating from 'Components/common/rating';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import EmbedSvg from 'Components/core/common/embedSVG';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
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
		onFetchBreakup: PropTypes.func.isRequired,
		bookButtonLockStatus: PropTypes.bool.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	productPageSvg = require('Static/svg/product.svg');

	componentDidMount() {
		const { booking, pricing, fetchingStatus, onFetchBreakup } = this.props;
		const { id } = booking;
		if (!fetchingStatus) {
			onFetchBreakup({ id, booking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const { booking, pricing, onFetchBreakup, fetchingStatus } = this.props;
		const { id } = booking;
		if (
			this.hasUserChanged(prevProps) ||
			this.hasCustomerCountChanged(prevProps) ||
			this.shallApplyPromoCode(this.props)
		) {
			if (!fetchingStatus) {
				onFetchBreakup({ id, booking, pricing });
			}
		}
	}

	getBookingCardInfo = () => {
		const { product, booking, pricing } = this.props;
		const { name, averageRating: avgRating } = product;
		const address = ProductUtils.getAddressAsString(product);
		const slotDesc = BookingUtils.getSlotDescription(booking, pricing);
		const ticketDesc = BookingUtils.getTicketDescription(booking, pricing);
		const scheduleInfo = BookingUtils.getScheduleInfo(booking, pricing);
		const peopleSelections = BookingUtils.getPeopleSelections(booking);
		const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
		const pricesWithSelections = BookingUtils.getPricesWithSelections(
			priceProfile,
			peopleSelections,
		);
		const profileType = priceProfile.get('type');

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
			cookies,
			user,
			bookButtonLockStatus,
			bookingStatus,
			onBookNowClick,
			onEditClick,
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
		} = this.getBookingCardInfo();

		const {
			// Data from breakup
			priceAsString,
			billableCurency,
			billablePriceAsString,
			conversionString,
			discountAsString,
			inventoryDiscount,
			inventoryDiscountAsString,
			cashbackAmount,
			cashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText,
			originalPriceAsString,
			priceSaved,
			priceSavedAsString,
		} = this.getBreakupInfo();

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
							{avgRating ? <Rating value={avgRating} /> : null}
						</div>
						<div className='info-item'>
							{this.getLocationSvg()}
							<span>{address}</span>
						</div>
						<div className='info-item'>
							{this.getCalendarSvg()}
							<span>{slotDesc}</span>
						</div>
						{ticketDesc ? (
							<div
								className='info-item highlighted'
								onClick={onEditClick}
							>
								{this.getTicketSvg()}
								<span className='description'>
									{ticketDesc}
								</span>
								<LSpan className='edit-button'>
									{strings.CMN_EDIT}
								</LSpan>
							</div>
						) : null}
						{scheduleInfo ? (
							<div className='info-item'>
								{this.getInfoSvg()}
								<span>{scheduleInfo}</span>
							</div>
						) : null}
						<div className='breakup-wrapper'>
							<div key='selection' className='breakup-item'>
								<span className='breakup-item-left'>
									{selectionText}
								</span>
								<span className='breakup-item-right'>
									{originalPriceAsString}
								</span>
							</div>
							{inventoryDiscount > 0 ? (
								<div key='discount' className='breakup-item'>
									<LSpan className='breakup-item-left'>
										{strings.CMN_HEADOUT_DISCOUNT}
									</LSpan>
									<span className='breakup-item-right'>
										– &nbsp;{inventoryDiscountAsString}
									</span>
								</div>
							) : null}
							{this.getExtraChargesHTML()}
							{breakup.get('usingCoupon') ? (
								<div key='promo-code' className='breakup-item'>
									<LSpan className='breakup-item-left'>
										{strings.CMN_PROMO_CODE}
									</LSpan>
									<span className='breakup-item-right'>
										– &nbsp;{discountAsString}
									</span>
								</div>
							) : null}
							{walletCreditsUsed ? (
								<div key='wallet' className='breakup-item'>
									<LSpan className='breakup-item-left'>
										{strings.CMN_HEADOUT_WALLET}
									</LSpan>
									<span className='breakup-item-right'>
										– &nbsp;{walletCreditsAsString}
									</span>
								</div>
							) : null}
							<hr className='breakup-divider' />
							{conversionString ? (
								<div>
									<div key='total' className='breakup-item'>
										<LSpan className='breakup-item-left'>
											{strings.CP_TOTAL}
										</LSpan>
										<LSpan className='breakup-item-right'>
											{priceAsString}
										</LSpan>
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
							<Conditional if={priceSaved > 0}>
								<div className='breakup-item'>
									<div className='discount-cta'>
										<EmbedSvg
											path={this.productPageSvg}
											symbolID='saved-money'
											className='saved-money'
										/>
										<span>You saved&nbsp;</span>{' '}
										<span className='bold'>
											{priceSavedAsString}
										</span>
									</div>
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
