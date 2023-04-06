import * as React from 'react';

export const SortIconSvg = (props: any) => {
	return (
		<svg
			width='16'
			height='16'
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M6 2L6 14'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M6 14L2 10'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M10 14L10 2'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M9.99999 2L14 6'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
