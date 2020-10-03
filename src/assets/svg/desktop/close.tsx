import * as React from 'react';

export const CloseSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M13.3327 2.66699L2.66602 13.3337'
				stroke='#545454'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M2.66602 2.66699L13.3327 13.3337'
				stroke='#545454'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
