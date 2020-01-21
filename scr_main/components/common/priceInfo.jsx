import React from 'react';
import PropTypes from 'prop-types';
/* Comp */
import LSpan from '../core/common/localizedTags/localizedSpan';
import LeftRightContent from '../mobile/leftRightContent';
/* Const */
import { strings } from 'Constants/strings';

class PriceInfo extends React.PureComponent {
	static propTypes = {
		priceTag: PropTypes.object.isRequired,
		isSingleVariant: PropTypes.bool,
		showFrom: PropTypes.bool,
	};

	render() {
		const { isSingleVariant, priceTag, showFrom } = this.props;
		if (!priceTag) {
			return null;
		}
		const { price, originalPrice, discountInPercent, currency } = priceTag;
		const currSymbol = currency.get('localSymbol');
		return (
			<div className='from-price-wrapper'>
				{!isSingleVariant && showFrom ? (
					<div className='from-text'>
						<LSpan>{strings.CMN_FROM}</LSpan>
					</div>
				) : null}
				<LeftRightContent
					className='left-right-section'
					left={
						<span className='original-price'>
							{originalPrice > price
								? `${currSymbol}${originalPrice}`
								: null}
						</span>
					}
					right={
						<span className='final-price'>
							{currSymbol}
							{price}
						</span>
					}
				/>
				{discountInPercent && discountInPercent > 0 ? (
					<div>
						<LSpan className='discount'>
							{strings.formatString(
								strings.VPPI_DISCOUNT,
								discountInPercent.toFixed(),
							)}
						</LSpan>
					</div>
				) : null}
			</div>
		);
	}
}

export default PriceInfo;
