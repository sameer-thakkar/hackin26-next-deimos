import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { PROFILE_TYPE } from 'Constants/constants';
import Gen from 'Utils/gen';
import EmbedSvg from 'Components/core/common/embedSVG';
import { fetchSeatmapBreakup } from 'Thunks/breakup';
import StateUtils from 'Utils/stateUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getConversionString,
	getPriceBreakup,
} from 'Utils/breakupUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class CheckoutDetailsComponentSeatmap extends React.PureComponent {
	static propTypes = {
		name: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		product: PropTypes.object,
		booking: PropTypes.object,
		breakup: PropTypes.object,
		user: PropTypes.object,
		slotDesc: PropTypes.string,
		ticketDesc: PropTypes.string,
		pricePayableAsString: PropTypes.string.isRequired,
		pricesWithSelections: PropTypes.array.isRequired,
		promoCodeDiscount: PropTypes.number,
		walletCreditsUsed: PropTypes.number,
		profileType: PropTypes.string.isRequired,
		currency: PropTypes.object.isRequired,
		totalGuests: PropTypes.number.isRequired,
		fetchingStatus: PropTypes.bool,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		extraChargesList: PropTypes.object,
	};

	componentDidMount() {
		const {
			booking,
			pricing,
			fetchingStatus,
			onFetchSeatmapBreakup,
		} = this.props;
		const { id } = booking;
		if (!fetchingStatus) {
			onFetchSeatmapBreakup({ id, booking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const {
			pricing,
			booking,
			fetchingStatus,
			user,
			onFetchSeatmapBreakup,
		} = this.props;
		if (
			user !== prevProps.user ||
			booking.getIn(['promoObject', 'shallApplyPromoCode'])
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

	getBreakupItems = () => {
		const { profileType, pricesWithSelections, currency } = this.props;
		if (profileType === PROFILE_TYPE.PER_PERSON) {
			return pricesWithSelections.map(priceWithSelection => {
				const { number, type, price } = priceWithSelection;
				return {
					left: `${number} ${type} x ${Gen.formatPrice(
						price,
						currency,
					)}`,
					right: `${Gen.formatPrice(price * number, currency)}`,
				};
			});
		} else if (profileType === PROFILE_TYPE.PER_GROUP) {
			const { number, price } = pricesWithSelections[0];

			return [
				{
					left: `${number} Nos`,
					right: `${Gen.formatPrice(price, currency)}`,
				},
			];
		}

		return [];
	};

	productSvg = require('static/svg/product.svg');

	render() {
		const {
			name,
			breakup,
			slotDesc,
			ticketDesc,
			pricePayableAsString,
			promoCodeDiscount,
			walletCreditsUsed,
			currency,
			extraChargesList,
		} = this.props;

		const priceBreakup = getPriceBreakup(breakup);

		// waiting for breakup API response
		if (!priceBreakup) return null;

		const billableCurency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = Gen.formatPrice(
			billablePrice,
			billableCurency,
		);

		const conversionString = getConversionString(breakup);

		const discountAsString = Gen.formatPrice(promoCodeDiscount, currency);
		const walletCreditsAsString = Gen.formatPrice(
			walletCreditsUsed,
			currency,
		);

		return (
			<div className='checkout-details-wrapper'>
				<div className='condensed-details-wrapper'>
					<div className='description-price-wrapper'>
						<div className='description-wrapper'>
							<div className='product-name'>
								<span>{name}</span>
							</div>
							<div className='slot-description'>
								<span>{slotDesc}</span>
							</div>
							<div className='ticket-description'>
								<span>Seats: {ticketDesc}</span>
							</div>
						</div>
					</div>
				</div>
				<div className='price-breakup-wrapper'>
					{this.getBreakupItems().map((breakupItem, index) => {
						const { left, right } = breakupItem;
						return (
							<div className='breakup-item' key={index}>
								<span>{left}</span>
								<span>{right}</span>
							</div>
						);
					})}
					{extraChargesList
						? extraChargesList.map((item, index) => {
								const { name: itemName, value } = item;
								const valueAsString = Gen.formatPrice(
									value,
									currency,
								);
								return (
									<div
										className='breakup-item discount'
										key={index}
									>
										<span>{itemName}</span>
										<span>{valueAsString}</span>
									</div>
								);
						  })
						: null}
					{promoCodeDiscount ? (
						<div className='breakup-item discount deducted'>
							<div className='discount-svg'>
								<EmbedSvg
									path={this.productSvg}
									symbolID='discount-applied'
								/>
							</div>
							<LSpan>{strings.CPCD_PROMO_CODE_APPLIED}</LSpan>
							<span>- {discountAsString}</span>
						</div>
					) : null}
					{walletCreditsUsed ? (
						<div className='breakup-item discount deducted'>
							<div className='discount-svg'>
								<EmbedSvg
									path={this.productSvg}
									symbolID='discount-applied'
								/>
							</div>
							<LSpan>{strings.CMN_HEADOUT_WALLET}</LSpan>
							<span>- {walletCreditsAsString}</span>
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
									{pricePayableAsString}
								</span>
							</div>
							<div className='breakup-item total'>
								<LSpan className='breakup-item-left'>
									{strings.formatString(
										strings.CP_TOTAL_IN_CURRENCY,
										billableCurency
											? billableCurency.get('symbol')
											: '',
									)}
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
								{pricePayableAsString}
							</span>
						</div>
					)}
				</div>
			</div>
		);
	}
}

export const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const product = StateUtils.getProduct(state, id);
	const user = StateUtils.getUser(state);
	const fetchingStatus = StateUtils.getBreakupFetchingStatus(state, id);
	return {
		product,
		user,
		fetchingStatus,
	};
};
const mapDispatchToProps = dispatch => ({
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
});

export default withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(CheckoutDetailsComponentSeatmap),
);
