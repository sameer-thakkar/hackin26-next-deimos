import React from 'react';
import PropTypes from 'prop-types';
import { PROFILE_TYPE } from 'Constants/constants';
import Gen from 'Utils/gen';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class CheckoutDetailsComponent extends React.PureComponent {
	static propTypes = {
		name: PropTypes.string.isRequired,
		ticketDesc: PropTypes.string,
		pricePayableAsString: PropTypes.string.isRequired,
		pricesWithSelections: PropTypes.array.isRequired,
		promoCodeDiscount: PropTypes.number,
		walletCreditsUsed: PropTypes.number,
		profileType: PropTypes.string.isRequired,
		currency: PropTypes.object.isRequired,
		totalGuests: PropTypes.number.isRequired,
		condensed: PropTypes.bool.isRequired,
		extraChargesList: PropTypes.object,
	};

	static getDerivedStateFromProps(props) {
		return {
			condensed: props.condensed,
		};
	}

	state = {
		condensed: false,
	};

	onCondense = () => {
		this.setState({ condensed: !this.state.condensed });
	};

	getBreakupItems = () => {
		const { profileType, pricesWithSelections, currency } = this.props;
		if (profileType === PROFILE_TYPE.PER_PERSON) {
			return pricesWithSelections.map(priceWithSelection => {
				const { number, price, displayName } = priceWithSelection;
				return {
					left: `${number} ${displayName} x ${Gen.formatPrice(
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

	productPageSvg = require('../../../static/svg/product.svg');

	render() {
		const {
			name,
			ticketDesc,
			pricePayableAsString,
			promoCodeDiscount,
			walletCreditsUsed,
			currency,
			totalGuests,
			extraChargesList,
		} = this.props;

		const discountAsString = Gen.formatPrice(promoCodeDiscount, currency);
		const walletCreditsAsString = Gen.formatPrice(
			walletCreditsUsed,
			currency,
		);

		return (
			<div
				onClick={this.onCondense}
				className={`checkout-details-wrapper ${
					this.state.condensed ? 'condensed' : ''
				}`}
			>
				<div className='condensed-details-wrapper'>
					<div className='description-price-wrapper'>
						<div className='description-wrapper'>
							<div className='product-name'>
								<LSpan>{name}</LSpan>
							</div>
							<div className='ticket-description'>
								<LSpan>{ticketDesc}</LSpan>
							</div>
						</div>
						<div className='checkout-price'>
							<span>{pricePayableAsString}</span>
						</div>
					</div>
					<div className='condensed-price-breakup-wrapper'>
						{this.state.condensed ? (
							<span>
								{totalGuests}{' '}
								{totalGuests > 1 ? 'Guests' : 'Guest'}
							</span>
						) : null}
						<div className='down-arrow-svg'>
							<EmbedSvg
								path={this.productPageSvg}
								symbolID='downArrow'
							/>
						</div>
					</div>
				</div>
				<div
					className={`price-breakup-wrapper ${
						this.state.condensed ? 'hidden' : ''
					}`}
				>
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
									path={this.productPageSvg}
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
									path={this.productPageSvg}
									symbolID='discount-applied'
								/>
							</div>
							<span>{strings.CMN_HEADOUT_WALLET}</span>
							<span>- {walletCreditsAsString}</span>
						</div>
					) : null}
				</div>
			</div>
		);
	}
}

export default CheckoutDetailsComponent;
