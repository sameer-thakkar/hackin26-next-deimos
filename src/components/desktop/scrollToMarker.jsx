import React from 'react';

import { DownArrowSvg } from 'Assets/svg/product';

import { smoothScroll } from 'Utils/scrollUtils';

const ScrollToMarker = () => {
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
					<DownArrowSvg />
				</div>
			</div>
			<div className='half-line' />
		</div>
	);
};

export default ScrollToMarker;
