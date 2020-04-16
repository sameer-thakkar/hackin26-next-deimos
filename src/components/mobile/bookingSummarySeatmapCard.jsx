import React from 'react';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { DISNEY_SHOWS_PRODUCT_IDS } from 'Constants/constants';
import { strings } from 'Constants/strings';
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import Rating from 'Components/common/rating';
import Gen from 'Utils/gen';
import BookingUtils from 'Utils/bookingUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import PromoUtils from 'Utils/promoUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getConversionString,
	getCouponCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getPriceSaved,
	getProductCashbackAmount,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { fetchSeatmapBreakup } from 'Thunks/breakup';
import PromoCode from './promoCode';
/* Components */
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import AvailabilityText from './availabilityText';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';
import { setPromoCode } from 'Actions/booking';
import { showCashbackInfoSection } from 'Utils/hostUtils';

if (!EnvUtils.isServer()) {
	require('Less/mobile/booking-summary-card.less');
}

class BookingSummarySeatmapCardElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		breakup: PropTypes.object.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		user: PropTypes.object,
		onSetPromoCode: PropTypes.func,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { booking, pricing, onFetchSeatmapBreakup } = this.props;
		const { id } = booking;
		onFetchSeatmapBreakup({ id, booking, pricing });
	}

	componentDidUpdate(prevProps) {
		const {
			user: nextUser,
			booking: nextBooking,
			pricing: nextPricing,
			onFetchSeatmapBreakup,
		} = this.props;
		const { user, booking } = prevProps;
		const hasCustomerCountChanged =
			booking.get('selectionMap') !== nextBooking.get('selectionMap') ||
			booking.get('groupSize') !== nextBooking.get('groupSize');
		const shallApplyPromoCode = nextBooking.getIn([
			'promoObject',
			'shallApplyPromoCode',
		]);
		if (
			user !== nextUser ||
			hasCustomerCountChanged ||
			shallApplyPromoCode
		) {
			onFetchSeatmapBreakup({
				id: nextBooking.get('id'),
				booking: nextBooking,
				pricing: nextPricing,
			});
		}
	}

	getDateTime = () => {
		const { booking, pricing } = this.props;
		const constructedDateTimeData = BookingUtils.getConstructedDateTimeData(
			booking,
			pricing,
		);
		return constructedDateTimeData.timeWithoutSeconds
			? `${constructedDateTimeData.timeWithoutSeconds}, ${constructedDateTimeData.expandedDate}`
			: `${constructedDateTimeData.expandedDate}`;
	};

	getTicketDescription = () =>
		SeatmapUtils.getTicketDescription(
			this.props.booking,
			this.props.pricing,
		);

	getBreakupInfo = () => {
		const { breakup, booking, user } = this.props;
		const currency = getCurrency(breakup);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const pricePayable = getPricePayable(breakup);
		const priceAsString = Gen.formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = Gen.formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);
		const appliedPromoCode = PromoUtils.getAppliedPromoCode(booking);
		const discountAsString = Gen.formatPrice(promoCodeDiscount, currency);
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = Gen.formatPrice(cashbackAmount, currency);
		const cashbackText = strings.formatString(
			user ? strings.CP_RECEIVE_CASHBACK : strings.CNF_CASHBACK_ELIGIBLE,
			cashbackAsString,
		);
		const productCashback = getProductCashbackAmount(breakup);
		const productCashbackAsString = Gen.formatPrice(
			productCashback,
			currency,
		);
		const couponCashback = getCouponCashbackAmount(breakup);
		const couponCashbackAsString = Gen.formatPrice(
			couponCashback,
			currency,
		);
		const walletCreditsAsString = Gen.formatPrice(
			walletCreditsUsed,
			currency,
		);
		const pricesWithSelections = SeatmapUtils.getPricesWithSelections(
			booking,
		);
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = Gen.formatPrice(originalPrice, currency);
		const priceSavedAmount = getPriceSaved(breakup);
		const priceSavedAsString = Gen.formatPrice(priceSavedAmount, currency);
		return {
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			appliedPromoCode,
			discountAsString,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			productCashback,
			productCashbackAsString,
			priceSavedAmount,
			priceSavedAsString,
			couponCashback,
			couponCashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			pricesWithSelections,
			originalPriceAsString,
		};
	};

	getExtraChargesHTML = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		return extraChargesList
			? extraChargesList.map((item, index) => {
					const { name: itemName, value } = item;
					const valueAsString = Gen.formatPrice(value, currency);
					return (
						<div className='breakup-item-wrapper'>
							<div className='breakup-item' key={index}>
								<span className='block item-name'>
									{itemName}
								</span>
								<span className='block value'>
									{valueAsString}
								</span>
							</div>
						</div>
					);
			  })
			: null;
	};

	getLtdFaceValue = price => Math.ceil((price / 1.2) * 4) / 4;

	showFaceValue = () =>
		DISNEY_SHOWS_PRODUCT_IDS.indexOf(this.props.product.get('id')) >= 0;

	checkoutPageSvg = require('Static/svg/checkout.svg');

	boostersSvg = require('Static/svg/boosters.svg');

	renderPriceSummary = () => {
		const {
			product,
			booking,
			breakup,
			onPromoCodeApply,
			onPromoCodeInputChange,
			onSetPromoCode,
			cookies,
			host,
			user,
		} = this.props;

		const {
			currency,
			priceAsString,
			billableCurrency,
			promoCodeDiscount,
			appliedPromoCode,
			couponCashback,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			discountAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			pricesWithSelections,
			priceSavedAmount,
			priceSavedAsString,
		} = this.getBreakupInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const isFreeCancellation = false;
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
			<div className='price-summary'>
				<div className='price-summary-container'>
					{pricesWithSelections.map(({ type, number, price }, i) => (
						<div className='breakup-item-wrapper' key={i}>
							<div className='breakup-item'>
								<span className='block item-name'>
									{number} {type.toLowerCase()}
								</span>
								<span className='block value'>
									{Gen.formatPrice(number * price, currency)}
								</span>
							</div>
							{this.showFaceValue() ? (
								<div className='breakup-item-description'>
									<span className='block face-value'>
										Face Value{' '}
										{Gen.formatPrice(
											this.getLtdFaceValue(price),
											currency,
										)}{' '}
										(Per Ticket)
									</span>
								</div>
							) : null}
						</div>
					))}

					{this.getExtraChargesHTML()}

					<Conditional if={walletCreditsUsed}>
						<div className='breakup-item-wrapper'>
							<div className='breakup-item'>
								<p className='block item-name'>
									Headout Wallet
								</p>
								<p className='block value'>
									- {walletCreditsAsString}
								</p>
							</div>
						</div>
					</Conditional>

					<Conditional if={promoCodeDiscount || couponCashback}>
						<div className='breakup-item-wrapper'>
							<div className='breakup-item promo-code-applied'>
								<p className='block item-name'>
									<span className='promo-code'>
										{appliedPromoCode}
									</span>{' '}
									Applied
									<EmbedSvg
										path={this.checkoutPageSvg}
										symbolID='check-icon'
									/>
								</p>
								<p className='block value'>
									{promoCodeDiscount
										? `- ${discountAsString}`
										: `${
												billableCurrency
													? billableCurrency.get(
															'localSymbol',
													  )
													: ''
										  }0`}
								</p>
							</div>
						</div>
					</Conditional>

					<PromoCode
						booking={booking}
						product={product}
						onSetPromoCode={onSetPromoCode}
						onPromoCodeApply={onPromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>

					{/* Todo: below will include product & coupon cashback */}
					<Conditional
						if={
							cashbackAmount &&
							showCashbackInfoSection(cookies, host)
						}
					>
						<BreakupItemTooltip
							text={cashbackText}
							tooltipHTML={tooltipText}
						/>
					</Conditional>

					<Conditional
						if={
							billableCurrency.get('code') !==
							currency.get('code')
						}
					>
						<BreakupItemTooltip
							text={
								billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.CURRENCY,
											billableCurrency.get('code'),
									  )
									: null
							}
							tooltipHTML={
								<LP>
									{billableCurrency
										? strings.formatString(
												strings.CP_BILLABLE.DESCRIPTION,
												<b>{currency.get('code')}</b>,
												<b>
													{billableCurrency.get(
														'code',
													)}
												</b>,
										  )
										: null}
								</LP>
							}
						/>
					</Conditional>

					<Conditional
						if={!(extraChargesList && extraChargesList.size > 0)}
					>
						<LP className='cvr-boosters no-additional-fee'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='no-additonal-fee'
							/>
							{strings.CVRB.NO_ADDITIONAL_FEE}
						</LP>
					</Conditional>

					<Conditional if={isFreeCancellation}>
						<LP className='cvr-boosters free-cancellation'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='free-cancellation'
							/>
							{`${
								strings.CVRB.FREE_CANCELLATION
							} ${new Date().toJSON().slice(0, 10)}`}
						</LP>
					</Conditional>
				</div>
				<div className='price-summary-inner-wrapper'>
					<div className='breakup-item-wrapper'>
						<div className='breakup-item total-payable'>
							<LP className='block bolder fs-19 item-name'>
								{strings.CP_TOTAL_PAYABLE}
							</LP>
							<p className='block bolder fs-19 value'>
								{priceAsString}
							</p>
						</div>
					</div>
					<div className='breakup-item-wrapper'>
						<div className='breakup-item'>
							{priceSavedAmount > 0 ? (
								<div className='value discount-box'>
									<EmbedSvg
										path={this.checkoutPageSvg}
										symbolID='saved-money'
										className='saved-money'
									/>
									<LSpan>{strings.YOU_SAVED}&nbsp;</LSpan>{' '}
									<span className='bold'>
										{priceSavedAsString}
									</span>
								</div>
							) : null}
						</div>
					</div>
				</div>
			</div>
		);
	};

	render() {
		const { product, breakup, booking, pricing } = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		const { name, averageRating, reviewCount } = product;
		const isLimitedSeats = false;
		const { inventoryMapByDateTime } = pricing;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const getVariantsInformation = inventoryMapByDateTime.hasIn([
			selectedDate,
			selectedTime,
		])
			? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
			: undefined;
		const tourInformation = getVariantsInformation
			? getVariantsInformation.find(
					item => item.get('tourId') === selectedTourId,
			  )
			: null;
		const { availability, remaining } = tourInformation;
		const ticketDescription = this.getTicketDescription();

		return (
			<div className='booking-summary-container'>
				<div className='product-summary'>
					<p className='name'>{name}</p>
					<Conditional if={reviewCount > 0}>
						<div className='review'>
							<Rating
								value={averageRating}
								fillColor='#ffbb58'
								emptyColor='#fff'
							/>
							<p className='review-count'>
								{reviewCount} reviews
							</p>
						</div>
					</Conditional>
				</div>
				<div className='booking-summary'>
					<p>
						<EmbedSvg
							path={this.checkoutPageSvg}
							symbolID='calendar-icon'
						/>
						{this.getDateTime()}
					</p>

					<Conditional if={ticketDescription}>
						<LP>
							<EmbedSvg
								path={this.checkoutPageSvg}
								symbolID='variant-icon'
							/>
							{ticketDescription}
						</LP>
					</Conditional>

					<AvailabilityText
						availability={availability}
						remaining={remaining}
						isSeatmapFlow={true}
					/>
					<Conditional if={isLimitedSeats}>
						<LP className='cvr-boosters timer'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='timer'
							/>
							{strings.CVRB.SELL_OUT_SOON}
						</LP>
					</Conditional>
					<div className='bite bite-left' />
					<div className='bite bite-right' />
				</div>
				{priceBreakup ? this.renderPriceSummary() : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.params;
	return {
		product: StateUtils.getProduct(state, id),
		pricing: StateUtils.getPricing(state, id),
		booking: StateUtils.getBooking(state, id),
		breakup: StateUtils.getBreakup(state, id),
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode) {
		dispatch(setPromoCode({ id: ownProps.params.id, promoCode }));
	},
});

const BookingSummarySeatmapCard = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingSummarySeatmapCardElements),
	),
);

export default BookingSummarySeatmapCard;
