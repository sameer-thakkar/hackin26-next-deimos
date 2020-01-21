import React from 'react';
import PropTypes from 'prop-types';
/* Components */
import VariantCardPrice from './variantCardPrice';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Button from '../core/common/button';
import EmbedSVG from '../core/common/embedSVG';
/* Const */
import { strings } from 'Constants/strings';

export default class SvgVariantSlotComponent extends React.Component {
	static propTypes = {
		tourGroupId: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object, // can be null also
		isAvailable: PropTypes.bool.isRequired,
		variantId: PropTypes.string.isRequired,
		nextAvailable: PropTypes.object,
		currency: PropTypes.object.isRequired,
		priceProfileMap: PropTypes.object.isRequired,
		onVariantItemClick: PropTypes.func.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		onVariantHover: PropTypes.func.isRequired,
	};

	onClick = () => this.props.onVariantItemClick(this.props.variantId);

	getNextAvailableText = nextAvailable =>
		nextAvailable &&
		nextAvailable.nextAvailableDate &&
		nextAvailable.nextAvailableTime ? (
			<div className='next-available' style={{ height: '3em' }}>
				<div className='text-copy'>
					<LSpan>{strings.VPVI_NEXT_AVAIL}</LSpan>
				</div>
				<div className='exact-time'>
					<LSpan>
						{`${nextAvailable.nextAvailableDate} ${nextAvailable.nextAvailableTime}`}
					</LSpan>
				</div>
			</div>
		) : null;

	bookingPageSvg = require('../../../static/svg/desktop/booking-page.svg');

	render() {
		const {
			tour,
			isAvailable,
			inventory,
			nextAvailable,
			isHighlighted,
			variantId,
			onVariantHover,
			priceProfileMap,
			currency,
		} = this.props;
		const { name } = tour;
		let remaining;
		let availability;
		if (inventory) {
			remaining = inventory.get('remaining');
			availability = inventory.get('availability');
		}
		return (
			<div
				className={[
					'svg-variant-slot-wrapper',
					isAvailable ? 'is-available' : 'is-unavailable',
					isHighlighted ? 'highlighted' : '',
				]
					.filter(x => !!x)
					.join(' ')}
				onClick={isAvailable ? this.onClick : null}
				onMouseEnter={() => onVariantHover(variantId)}
			>
				<div className='svg-variant-item-content'>
					<div className='name'>
						<span>{name}</span>
					</div>
					<div className='price'>
						{inventory ? (
							<VariantCardPrice
								inventory={inventory}
								currency={currency}
								priceProfileMap={priceProfileMap}
							/>
						) : null}
					</div>
					<div className='seats-left'>
						{isAvailable &&
						remaining < 10 &&
						remaining > 0 &&
						availability === 'LIMITED' ? (
							<LSpan>
								<EmbedSVG
									path={this.bookingPageSvg}
									symbolID='bolt-icon'
								/>
								{remaining === 1
									? strings.VPVI_SEAT_LEFT
									: strings.formatString(
											strings.VPVI_SEATS_LEFT,
											remaining,
									  )}
							</LSpan>
						) : null}
					</div>
					<div className='select-cta'>
						{!isAvailable ? (
							this.getNextAvailableText(nextAvailable)
						) : (
							<div className='button-wrapper'>
								<Button styleClassName='variant-select-button'>
									{strings.CMN_SELECT} >
								</Button>
							</div>
						)}
					</div>
				</div>
			</div>
		);
	}
}
