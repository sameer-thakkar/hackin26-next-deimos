import React from 'react';

export const HeaderCheveron = () => {
	return (
		<svg
			width='32'
			height='32'
			viewBox='0 0 32 32'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
		>
			<rect
				width='32'
				height='32'
				rx='16'
				fill='white'
				fillOpacity='0.2'
			/>
			<path
				d='M23.5 16L8.5 16'
				stroke='white'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M16 23.5L8.5 16L16 8.5'
				stroke='white'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
