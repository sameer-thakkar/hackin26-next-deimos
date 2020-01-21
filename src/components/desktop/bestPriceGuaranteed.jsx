import React from 'react';
import EmbedSvg from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const BestPriceGuaranteed = () => {
	const productPageSvg = require('../../../static/svg/product-page.svg');
	return (
		<div className='best-price-guaranteed-wrapper'>
			<EmbedSvg path={productPageSvg} symbolID='emoji100' />
			<LSpan className='block'>{strings.BBC_BEST_PRICE}</LSpan>
		</div>
	);
};

export default BestPriceGuaranteed;
