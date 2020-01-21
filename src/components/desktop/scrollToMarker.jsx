import React from 'react';
import EmbedSvg from '../core/common/embedSVG';
import smoothScroll from 'Utils/scrollUtils';

const ScrollToMarker = () => {
	const productPageSvg = require('../../../static/svg/product.svg');
	return (
		<div
			className='scroll-to-marker-wrapper'
			ref={node => (this.scrollIndicator = node)}
		>
			<div className='half-line' />
			<div
				className='scroll-indicator-wrapper'
				onClick={() => smoothScroll(this.scrollIndicator, 500)}
			>
				<div className='scroll-indicator-inner'>
					<EmbedSvg path={productPageSvg} symbolID='downArrow' />
				</div>
			</div>
			<div className='half-line' />
		</div>
	);
};

export default ScrollToMarker;
