import * as React from 'react';

export const CheckIconSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='20'
			height='20'
			fill='none'
			viewBox='0 0 20 20'
			{...props}
		>
			<path
				stroke='#8000FF'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M17.5 4.167L7.187 15 2.5 10.076'
			></path>
		</svg>
	);
};
