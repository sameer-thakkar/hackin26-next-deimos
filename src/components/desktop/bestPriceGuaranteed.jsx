import React from 'react';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { Emoji100Svg } from 'Assets/svg/productPage';

const BestPriceGuaranteed = () => {
	return (
		<div className='best-price-guaranteed-wrapper'>
			<Emoji100Svg />
			<LSpan className='block'>{strings.BBC_BEST_PRICE}</LSpan>
		</div>
	);
};

export default BestPriceGuaranteed;
