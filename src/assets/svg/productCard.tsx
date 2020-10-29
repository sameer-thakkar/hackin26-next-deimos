import * as React from 'react';

export const CloseSvg = props => {
	return (
		<svg viewBox='0 0 24 24' {...props}>
			<path
				d='M21.86 23.352l-9.943-9.943-9.86 9.86-1.41-1.408L10.509 12 .648 2.14 2.056.73l9.861 9.861L21.861.648l1.409 1.408L13.326 12l9.944 9.944z'
				fill='#BABABA'
				fillRule='evenodd'
			/>
		</svg>
	);
};

export const SafetyIconSvg = props => {
	return (
		<svg
			viewBox='0 0 24 24'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z'
				stroke='#185332'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const InfoIconSvg = props => {
	return (
		<svg viewBox='0 0 20 20' fill='none' {...props}>
			<path
				d='M9.99998 1.66634C5.39761 1.66634 1.66665 5.3973 1.66665 9.99967C1.66665 14.602 5.39761 18.333 9.99998 18.333C14.6024 18.333 18.3333 14.602 18.3333 9.99967C18.3333 5.3973 14.6024 1.66634 9.99998 1.66634Z'
				stroke='#A46E00'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M10 13.333L10 9.99967'
				stroke='#A46E00'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M10 6.66699L9.99167 6.66699'
				stroke='#A46E00'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const MessageIconSvg = props => {
	return (
		<svg viewBox='0 0 24 24' fill='none' {...props}>
			<path
				d='M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z'
				stroke='#185332'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M22 6L12 13L2 6'
				stroke='#545454'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const ChevronRight = props => {
	return (
		<svg
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M4.66666 14.6667L11.3333 8.00004L4.66666 1.33337'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
