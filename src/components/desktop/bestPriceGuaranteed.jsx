import React from 'react';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const BestPriceGuaranteed = () => {
	return (
		<div className='best-price-guaranteed-wrapper'>
			<LSpan className='block'>{strings.BBC_BEST_PRICE}</LSpan>
		</div>
	);
};

export default BestPriceGuaranteed;
