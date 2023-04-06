import * as React from 'react';

export const TickMarkSvg = (props: any) => {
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
				d='M14 3.33325L5.75 11.9999L2 8.06052'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
		</svg>
	);
};
