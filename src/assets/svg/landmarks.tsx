import React from 'react';

export const Landmarks = (props: any) => {
	return (
		<svg
			width='20'
			height='20'
			viewBox='0 0 20 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<rect width='20' height='20' rx='10' fill='#362E2C' />
			<path
				d='M9.89068 3.81953C9.95656 3.77717 10.0411 3.77717 10.107 3.81953L15.2593 7.13177C15.4272 7.23971 15.3507 7.5 15.1511 7.5H4.84638C4.64677 7.5 4.57032 7.2397 4.73823 7.13176L9.89068 3.81953Z'
				stroke='white'
				stroke-width='0.833333'
			/>
			<path
				d='M4.58203 14.5833H15.4154'
				stroke='white'
				stroke-width='0.833333'
				stroke-linecap='round'
			/>
			<path
				d='M13.7487 12.9167V9.16669'
				stroke='white'
				stroke-width='0.833333'
				stroke-linecap='round'
			/>
			<path
				d='M8.74866 12.9167V9.16669'
				stroke='white'
				stroke-width='0.833333'
				stroke-linecap='round'
			/>
			<path
				d='M11.2487 12.9167V9.16669'
				stroke='white'
				stroke-width='0.833333'
				stroke-linecap='round'
			/>
			<path
				d='M6.24866 12.9167V9.16669'
				stroke='white'
				stroke-width='0.833333'
				stroke-linecap='round'
			/>
		</svg>
	);
};
