import * as React from 'react';

export const BoltIconSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='12'
			height='12'
			fill='none'
			viewBox='0 0 12 12'
			{...props}
		>
			<path fill='#FFBC00' d='M6.5 1l-5 6H6l-.5 4 5-6H6l.5-4z'></path>
		</svg>
	);
};

export const PriceIncreaseIcon = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='24'
			height='24'
			viewBox='0 0 24 24'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<rect width='24' height='24' rx='12' fill='#FFD8D8' />
			<path
				d='M8 16L16 8'
				stroke='#EF0404'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M8 8H16V16'
				stroke='#EF0404'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const PriceDecreaseIcon = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='24'
			height='24'
			viewBox='0 0 24 24'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<rect width='24' height='24' rx='12' fill='#DBFDDB' />
			<path
				d='M8.00037 8L16.0004 16'
				stroke='#088943'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M8.00037 16L16.0004 16L16.0004 8'
				stroke='#088943'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const ChevronRightPurpleIcon = (
	props: React.SVGProps<SVGSVGElement>,
) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 10 10'
			fill='none'
			{...props}
		>
			<path
				d='M2.91699 9.16665L7.08366 4.99998L2.91699 0.833313'
				stroke='#8000FF'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
