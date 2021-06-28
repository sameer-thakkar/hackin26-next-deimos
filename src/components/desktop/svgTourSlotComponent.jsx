import React from 'react';
import PropTypes from 'prop-types';
import TourCardPrice from './tourCardPrice';
import LSpan from '../common/localizedTags/localizedSpan';
import Button from '../common/button';
import { strings } from 'Constants/strings';
import { BoltIconSvg } from 'Assets/svg/desktop/bookingPage';

export default class SvgTourSlotComponent extends React.Component {
	static propTypes = {
		tourGroupId: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object, // can be null also
		isAvailable: PropTypes.bool.isRequired,
		tourId: PropTypes.string.isRequired,
		variantId: PropTypes.string.isRequired,
		nextAvailable: PropTypes.object,
		currency: PropTypes.object.isRequired,
		priceProfileMap: PropTypes.object.isRequired,
		onTourItemClick: PropTypes.func.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		onTourHover: PropTypes.func.isRequired,
	};

	onClick = () =>
		this.props.onTourItemClick(this.props.tourId, this.props.variantId);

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

	render() {
		const {
			tour,
			isAvailable,
			inventory,
			nextAvailable,
			isHighlighted,
			tourId,
			onTourHover,
			priceProfileMap,
			currency,
		} = this.props;
		const { variantName: name } = tour;
		let remaining;
		let availability;
		if (inventory) {
			remaining = inventory.get('remaining');
			availability = inventory.get('availability');
		}
		return (
			<div
				className={[
					'svg-tours-slot-wrapper',
					isAvailable ? 'is-available' : 'is-unavailable',
					isHighlighted ? 'highlighted' : '',
				]
					.filter(x => !!x)
					.join(' ')}
				onClick={isAvailable ? this.onClick : null}
				onMouseEnter={() => onTourHover(tourId)}
			>
				<div className='svg-tours-item-content'>
					<div className='name'>
						<span>{name}</span>
					</div>
					<div className='price'>
						{inventory ? (
							<TourCardPrice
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
								<BoltIconSvg />
								{remaining === 1
									? strings.VPVI_TICKET_LEFT
									: strings.formatString(
											strings.VPVI_TICKETS_LEFT,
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
								<Button styleClassName='tour-select-button'>
									{strings.CMN_SELECT}
								</Button>
							</div>
						)}
					</div>
				</div>
			</div>
		);
	}
}
