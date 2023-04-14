import React from 'react';

import { DownArrowSvg } from 'Assets/svg/product';

import { smoothScroll } from 'Utils/scrollUtils';

const ScrollToMarker = () => {
	return (
		<div
			className='scroll-to-marker-wrapper'
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			ref={node => (this.scrollIndicator = node)}
		>
			<div className='half-line' />
			<div
				className='scroll-indicator-wrapper'
				// @ts-expect-error TS(2554): Expected 4-6 arguments, but got 2.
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
