import * as React from 'react';

export const CloseSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M13.333 2.667L2.667 13.333M2.667 2.667l10.666 10.666'
			></path>
		</svg>
	);
};
