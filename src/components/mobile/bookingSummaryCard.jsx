import React from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import 'Utils/envUtils';
import {
	getProduct,
	getPricing,
	getBooking,
	getBreakup,
	getUser,
	getHost,
	getProductTags,
	getDomainConfig,
} from 'Utils/stateUtils';
import Rating from '../common/rating';
import { formatPrice } from 'Utils/gen';
import {
	getConstructedDateTimeData,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getPeopleDescription,
	getSelectedInventory,
	getPriceProfile,
	getPeopleSelections,
} from 'Utils/bookingUtils';
import {
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
	getPricesWithSelections,
} from 'Utils/seatmapUtils';
import { isSeatmap } from 'Utils/bookingFlowUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import EmbedSvg from '../common/embedSVG';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getConversionString,
	getCouponCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getFinalPrice,
	getInventoryDiscount,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getPriceSaved,
	getProductCashbackAmount,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import PromoCode from './promoCode';
/* Components */
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';
import { PROFILE_TYPE } from 'Constants/constants';
import LSpan from '../common/localizedTags/localizedSpan';
import LP from '../common/localizedTags/localizedParagraph';
import AvailabilityText from './availabilityText';
import LoginWrapper from '../common/loginWrapper';
import Conditional from '../common/conditional';
/* Constants */
import { strings } from 'Constants/strings';
import { setPromoCode } from 'Actions/booking';
import {
	showCashbackOnBookingSummary,
	showDateTimeOnBookingSummary,
	showPaxInfoOnBookingSummary,
	showPromoCodeSection,
	showVariantInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import {
	isSelfCreditProduct as isSelfCreditProductfromProductUtils,
	isGiftCreditProduct as isGiftCreditProductfromProductUtils,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
} from 'Utils/productUtils';
import { isNormalUser } from 'Utils/userUtils';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';

class BookingSummaryCardElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		paxSelections: PropTypes.array,
		profileType: PropTypes.string,
		priceProfile: PropTypes.object,
		currency: PropTypes.object.isRequired,
		onSetPromoCode: PropTypes.func.isRequired,
		originalPriceProfileId: PropTypes.number,
		breakup: PropTypes.object,
		onFetchBreakup: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		user: PropTypes.object,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		productTags: PropTypes.array,
		host: PropTypes.string.isRequired,
		showCashbackInfo: PropTypes.bool.isRequired,
		isDigitalExperienceProduct: PropTypes.bool.isRequired,
	};

	componentDidMount() {
		const { booking, pricing } = this.props;
		this.isSeatmapProduct = isSeatmap(pricing);
		this.fetchBreakup({ booking, pricing });
	}

	componentWillReceiveProps(nextProps) {
		const { user: nextUser, booking: nextBooking } = nextProps;
		const { user, booking } = this.props;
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
			this.fetchBreakup(nextProps);
		}
	}

	getDateTime = () => {
		const { booking, pricing, isDigitalExperienceProduct } = this.props;
		const constructedDateTimeData = getConstructedDateTimeData(
			booking,
			pricing,
		);
		const timezone = isDigitalExperienceProduct
			? getLocalTimezoneSuffix()
			: '';

		return constructedDateTimeData.timeWithoutSeconds
			? `${constructedDateTimeData.timeWithoutSeconds}${timezone}, ${constructedDateTimeData.expandedDate}`
			: `${constructedDateTimeData.expandedDate}`;
	};

	getTicketDescription = () =>
		this.isSeatmapProduct
			? getTicketDescriptionfromSeatmapUtils(
					this.props.booking,
					this.props.pricing,
			  )
			: getTicketDescriptionfromBookingUtils(
					this.props.booking,
					this.props.pricing,
			  );

	getBreakupInfo = () => {
		const { breakup, booking, user } = this.props;
		const currency = getCurrency(breakup);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const pricePayable = getPricePayable(breakup);
		const priceAsString = formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);
		const inventoryDiscount = getInventoryDiscount(breakup);
		const appliedPromoCode = getAppliedPromoCode(booking);
		const couponDiscountAsString = formatPrice(promoCodeDiscount, currency);
		const inventoryDiscountAsString = formatPrice(
			inventoryDiscount,
			currency,
		);
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = formatPrice(cashbackAmount, currency);
		const cashbackText = strings.formatString(
			user ? strings.CP_RECEIVE_CASHBACK : strings.CNF_CASHBACK_ELIGIBLE,
			cashbackAsString,
		);
		const productCashback = getProductCashbackAmount(breakup);
		const productCashbackAsString = formatPrice(productCashback, currency);
		const couponCashback = getCouponCashbackAmount(breakup);
		const couponCashbackAsString = formatPrice(couponCashback, currency);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
		const selectionText = getPeopleDescription(booking);
		const pricesWithSelections = this.isSeatmapProduct
			? getPricesWithSelections(booking)
			: null;
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const finalPrice = getFinalPrice(breakup);
		const finalPriceAsString = formatPrice(finalPrice, currency);
		const priceSavedAmount = getPriceSaved(breakup);
		const priceSavedAsString = formatPrice(priceSavedAmount, currency);
		const creditAndPurchaseDiscount = formatPrice(
			cashbackAmount - pricePayable,
			currency,
		);
		return {
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			inventoryDiscount,
			appliedPromoCode,
			couponDiscountAsString,
			inventoryDiscountAsString,
			cashbackAmount,
			cashbackText,
			cashbackAsString,
			productCashback,
			productCashbackAsString,
			priceSavedAmount,
			priceSavedAsString,
			couponCashback,
			couponCashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText,
			pricesWithSelections,
			originalPriceAsString,
			finalPriceAsString,
			creditAndPurchaseDiscount,
		};
	};

	getExtraChargesHTML = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		return extraChargesList
			? extraChargesList.map((item, index) => {
					const { name, value } = item;
					let itemName = name;
					let tooltip = null;
					const valueAsString = formatPrice(value, currency);
					if (name === 'Fees') {
						itemName = strings.EXTRA_CHARGES.SERVICE_FEE.TEXT;
						tooltip = (
							<BreakupItemTooltip
								className='service-fee-tooltip'
								text={itemName}
								tooltipHTML={
									<LP>
										{
											strings.EXTRA_CHARGES.SERVICE_FEE
												.TOOLTIP_TEXT
										}
									</LP>
								}
							/>
						);
					}
					return (
						<div className='breakup-item-wrapper' key={index}>
							<div className='breakup-item'>
								<span className='block item-name'>
									{tooltip || itemName}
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

	getPaxSelectionPrices = () => {
		const {
			paxSelections,
			pricing,
			priceProfile,
			originalPriceProfileId,
			currency,
		} = this.props;
		const finalProfilePersons = priceProfile.get('persons');
		const originalProfilePersons = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'persons',
		]);
		return paxSelections.map(({ type, number }, index) => {
			const originalPrice = originalProfilePersons
				.find(profile => profile.get('type') === type)
				.get('price');
			const finalPrice = finalProfilePersons
				.find(profile => profile.get('type') === type)
				.get('price');
			return (
				<div className='breakup-item-wrapper' key={index}>
					<div className='breakup-item'>
						<LSpan className='block bolder item-name'>
							{`${number} ${
								strings.CP_PERSON_TYPES[type][
									`${number > 1 ? 'plural' : 'singular'}`
								]
							}`}
						</LSpan>
						<div className='block-inline-flex'>
							{finalPrice < originalPrice && (
								<span className='block stoked'>
									{formatPrice(
										originalPrice * number,
										currency,
									)}
								</span>
							)}
							<span className='block bold value'>
								{formatPrice(finalPrice * number, currency)}
							</span>
						</div>
					</div>
				</div>
			);
		});
	};

	getPaxBreakup = () => {
		const { profileType } = this.props;
		const { selectionText, finalPriceAsString } = this.getBreakupInfo();
		switch (profileType) {
			case PROFILE_TYPE.PER_PERSON: {
				return this.getPaxSelectionPrices();
			}
			case PROFILE_TYPE.PER_GROUP: {
				return selectionText && !this.isSeatmapProduct ? (
					<div className='breakup-item-wrapper'>
						<div className='breakup-item'>
							<span className='block bolder item-name'>
								{selectionText}
							</span>
							<span className='block bold value'>
								{finalPriceAsString}
							</span>
						</div>
					</div>
				) : null;
			}
			default:
				return null;
		}
	};

	fetchBreakup = ({ booking, pricing }) => {
		if (this.isSeatmapProduct) {
			this.props.onFetchSeatmapBreakup({
				id: booking.get('id'),
				booking,
				pricing,
			});
		} else {
			this.props.onFetchBreakup({
				id: booking.get('id'),
				booking,
				pricing,
			});
		}
	};

	checkoutPageSvg = require('Static/svg/checkout.svg');

	boostersSvg = require('Static/svg/boosters.svg');

	renderPriceSummary = () => {
		const {
			product,
			pricing,
			breakup,
			booking,
			user,
			onPromoCodeApply,
			onPromoCodeInputChange,
			onSetPromoCode,
			cookies,
			productTags,
			showCashbackInfo,
		} = this.props;
		const {
			priceAsString,
			billableCurrency,
			promoCodeDiscount,
			appliedPromoCode,
			currency,
			couponCashback,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			couponDiscountAsString,
			priceSavedAmount,
			priceSavedAsString,
			pricesWithSelections,
			walletCreditsUsed,
			walletCreditsAsString,
			creditAndPurchaseDiscount,
		} = this.getBreakupInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const isFreeCancellation = false;
		const isSelfCreditProduct = isSelfCreditProductfromProductUtils(
			productTags,
		);
		const isGiftCreditProduct = isGiftCreditProductfromProductUtils(
			productTags,
		);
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
					{showPaxInfoOnBookingSummary(productTags) &&
						this.getPaxBreakup()}
					{this.isSeatmapProduct
						? pricesWithSelections.map(
								({ type, number, price }, i) => (
									<div
										key={i}
										className='breakup-item-wrapper'
									>
										<div className='breakup-item'>
											<span className='block bolder item-name'>
												{number} {type.toLowerCase()}
											</span>
											<span className='block bold value'>
												{formatPrice(
													number * price,
													currency,
												)}
											</span>
										</div>
									</div>
								),
						  )
						: null}
					{this.getExtraChargesHTML()}
					<Conditional
						if={isGiftCreditProduct || isSelfCreditProduct}
					>
						<div className='breakup-item-wrapper'>
							<div className='breakup-item'>
								<span className='block item-name'>
									{isSelfCreditProduct
										? strings.CMN_HEADOUT_CREDITS
										: strings.CMN_HEADOUT_GIFT_CREDITS}
								</span>
								<span className='block lighter value'>
									{cashbackAsString}
								</span>
							</div>
						</div>
					</Conditional>
					<Conditional
						if={isGiftCreditProduct || isSelfCreditProduct}
					>
						<div className='breakup-item-wrapper'>
							<div className='breakup-item'>
								<span className='block item-name tea-green'>
									{strings.CMN_HEADOUT_DISCOUNT}
								</span>
								<span className='block lighter value tea-green'>
									{'- '}
									{creditAndPurchaseDiscount}
								</span>
							</div>
						</div>
					</Conditional>
					<Conditional if={walletCreditsUsed}>
						<div className='breakup-item-wrapper'>
							<div className='breakup-item'>
								<span className='block item-name'>
									Headout Wallet
								</span>
								<span className='block lighter value'>
									- {walletCreditsAsString}
								</span>
							</div>
						</div>
					</Conditional>
					{promoCodeDiscount || couponCashback ? (
						<div className='breakup-item-wrapper'>
							<div className='breakup-item promo-code-applied'>
								<span className='block item-name'>
									<span className='promo-code'>
										{appliedPromoCode}
									</span>{' '}
									Applied{' '}
									<EmbedSvg
										path={this.checkoutPageSvg}
										symbolID='check-icon'
									/>
								</span>
								<span className='block value'>
									{promoCodeDiscount
										? `- ${couponDiscountAsString}`
										: `${
												billableCurrency
													? billableCurrency.get(
															'localSymbol',
													  )
													: ''
										  }0`}
								</span>
							</div>
						</div>
					) : null}
					<Conditional if={showPromoCodeSection(productTags)}>
						<PromoCode
							booking={booking}
							product={product}
							pricing={pricing}
							onSetPromoCode={onSetPromoCode}
							onPromoCodeApply={onPromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
							user={user}
						/>
					</Conditional>
					{/* Todo: below will include product & coupon cashback */}
					{cashbackAmount &&
					showCashbackOnBookingSummary(productTags) &&
					isNormalUser(cookies) &&
					showCashbackInfo ? (
						<BreakupItemTooltip
							text={cashbackText}
							tooltipHTML={tooltipText}
						/>
					) : null}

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

					{!(extraChargesList && extraChargesList.size > 0) ? (
						<LP className='cvr-boosters no-additional-fee'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='no-additonal-fee'
							/>{' '}
							{strings.CVRB.NO_ADDITIONAL_FEE}
						</LP>
					) : null}
					{isFreeCancellation ? (
						<LP className='cvr-boosters free-cancellation'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='free-cancellation'
							/>
							{strings.formatString(
								strings.CVRB.FREE_CANCELLATION,
								new Date().toJSON().slice(0, 10),
							)}
						</LP>
					) : null}
				</div>
				<div className='price-summary-inner-wrapper'>
					<div className='breakup-item-wrapper'>
						<div className='breakup-item total-payable'>
							<LSpan className='block bolder fs-19 item-name'>
								{strings.CP_TOTAL_PAYABLE}
							</LSpan>
							<span className='block bolder fs-19 value'>
								{priceAsString}
							</span>
						</div>
					</div>
					<div className='breakup-item-wrapper'>
						<div className='breakup-item'>
							<Conditional if={priceSavedAmount > 0}>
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
							</Conditional>
						</div>
					</div>
				</div>
			</div>
		);
	};

	render() {
		const { product, breakup, booking, pricing, productTags } = this.props;
		const isLimitedSeats = false;
		const priceBreakup = getPriceBreakup(breakup);
		const { name, averageRating, reviewCount } = product;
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
					<Conditional if={showDateTimeOnBookingSummary(productTags)}>
						<p>
							<EmbedSvg
								path={this.checkoutPageSvg}
								symbolID='calendar-icon'
							/>
							{this.getDateTime()}
						</p>
					</Conditional>
					{this.getTicketDescription() &&
					showVariantInfoOnBookingSummary(productTags) ? (
						<p>
							<EmbedSvg
								path={this.checkoutPageSvg}
								symbolID='variant-icon'
							/>
							{this.getTicketDescription()}
						</p>
					) : null}
					<AvailabilityText
						availability={availability}
						remaining={remaining}
						isSeatmapFlow={false}
					/>
					<Conditional if={isLimitedSeats}>
						<LP className='cvr-boosters timer'>
							<EmbedSvg
								path={this.boostersSvg}
								symbolID='timer'
							/>
							<LSpan>{strings.CVRB.SELL_OUT_SOON}</LSpan>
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
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
		product,
	);
	const breakup = getBreakup(state, id);
	const user = getUser(state);
	const inventory = getSelectedInventory(pricing, booking);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile && priceProfile.get('type');
	const paxSelections = getPeopleSelections(booking);
	const originalPriceProfileId = inventory.get('originalPriceProfileId');
	const currency = product.get('currency');
	const host = getHost(state);
	const productTags = getProductTags(state, id, booking).toJS();
	const showCashbackInfo = getDomainConfig(state, ['showCashbackInfo']);
	return {
		product,
		pricing,
		booking,
		profileType,
		paxSelections,
		breakup,
		user,
		priceProfile,
		originalPriceProfileId,
		currency,
		host,
		productTags,
		showCashbackInfo,
		isDigitalExperienceProduct,
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
});

const BookingSummaryCard = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingSummaryCardElements),
	),
);

export default BookingSummaryCard;
