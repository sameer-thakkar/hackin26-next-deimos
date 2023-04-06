import React from 'react';

import { DiscountAppliedSvg, DownArrowSvg } from 'Assets/svg/product';

import { formatPrice } from 'Utils/gen';

import { PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
	name?: string;
	ticketDesc?: string;
	pricePayableAsString?: string;
	pricesWithSelections?: any[];
	promoCodeDiscount?: number;
	walletCreditsUsed?: number;
	profileType?: string;
	currency?: any;
	totalGuests?: number;
	condensed?: boolean;
	extraChargesList?: any;
};

type State = any;

class CheckoutDetailsComponent extends React.PureComponent<Props, State> {
	static getDerivedStateFromProps(props: any) {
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
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			return pricesWithSelections.map(priceWithSelection => {
				const { number, price, displayName } = priceWithSelection;
				return {
					left: `${number} ${displayName} x ${formatPrice(
						price,
						currency,
					)}`,
					right: `${formatPrice(price * number, currency)}`,
				};
			});
		} else if (profileType === PROFILE_TYPE.PER_GROUP) {
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			const { number, price } = pricesWithSelections[0];

			return [
				{
					left: `${number} Nos`,
					right: `${formatPrice(price, currency)}`,
				},
			];
		}

		return [];
	};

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

		const discountAsString = formatPrice(promoCodeDiscount, currency);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);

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
								{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
								{totalGuests > 1 ? 'Guests' : 'Guest'}
							</span>
						) : null}
						<div className='down-arrow-svg'>
							<DownArrowSvg />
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
						? extraChargesList.map((item: any, index: any) => {
								const { name: itemName, value } = item;
								const valueAsString = formatPrice(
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
								<DiscountAppliedSvg />
							</div>
							<LSpan>{strings.CPCD_PROMO_CODE_APPLIED}</LSpan>
							<span>- {discountAsString}</span>
						</div>
					) : null}
					{walletCreditsUsed ? (
						<div className='breakup-item discount deducted'>
							<div className='discount-svg'>
								<DiscountAppliedSvg />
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
