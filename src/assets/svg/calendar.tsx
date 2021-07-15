import * as React from 'react';

export const CalendarSvg = props => {
	return (
		<svg
			width='20'
			height='20'
			viewBox='0 0 20 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M15.8333 3.33594H4.16667C3.24619 3.33594 2.5 4.08213 2.5 5.0026V16.6693C2.5 17.5897 3.24619 18.3359 4.16667 18.3359H15.8333C16.7538 18.3359 17.5 17.5897 17.5 16.6693V5.0026C17.5 4.08213 16.7538 3.33594 15.8333 3.33594Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M13.3335 1.66797V5.0013'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M6.6665 1.66797V5.0013'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M2.5 8.33594H17.5'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
