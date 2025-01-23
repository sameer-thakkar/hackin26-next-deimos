import * as React from 'react';

export const DownNoTailArrowSvg = (props: any) => {
	return (
		<svg viewBox='0 0 284.9 284.9' {...props}>
			<path d='M282.1 76.5l-14.3-14.3c-1.9-1.9-4.1-2.9-6.6-2.9 -2.5 0-4.7 1-6.6 2.9L142.5 174.4 30.3 62.2c-1.9-1.9-4.1-2.9-6.6-2.9 -2.5 0-4.7 1-6.6 2.9L2.9 76.5C1 78.4 0 80.6 0 83.1c0 2.5 1 4.7 2.9 6.6l133 133c1.9 1.9 4.1 2.9 6.6 2.9s4.7-1 6.6-2.9L282.1 89.6c1.9-1.9 2.8-4.1 2.8-6.6C284.9 80.6 284 78.4 282.1 76.5z' />
		</svg>
	);
};

export const LeftNoTailArrowSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 284.9 284.9' {...props}>
			<path d='M110.5 142.5L222.7 30.3c1.9-1.9 2.9-4.1 2.9-6.6 0-2.5-1-4.7-2.9-6.6L208.4 2.9C206.5 1 204.3 0 201.9 0c-2.5 0-4.7 1-6.6 2.9L62.2 135.9c-1.9 1.9-2.9 4.1-2.9 6.6 0 2.5 0.9 4.7 2.9 6.6l133 133c1.9 1.9 4.1 2.9 6.6 2.9 2.5 0 4.7-1 6.6-2.9l14.3-14.3c1.9-1.9 2.9-4.1 2.9-6.6 0-2.5-0.9-4.7-2.9-6.6L110.5 142.5z' />
		</svg>
	);
};

export const RightNoTailArrowSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 284.9 284.9' {...props}>
			<path d='M222.7 135.9L89.7 2.9C87.7 1 85.6 0 83.1 0c-2.5 0-4.7 1-6.6 2.9L62.2 17.1c-1.9 1.9-2.9 4.1-2.9 6.6 0 2.5 0.9 4.7 2.9 6.6l112.2 112.2L62.2 254.7c-1.9 1.9-2.9 4.1-2.9 6.6 0 2.5 0.9 4.7 2.9 6.6l14.3 14.3c1.9 1.9 4.1 2.9 6.6 2.9 2.5 0 4.7-1 6.6-2.9l133-133c1.9-1.9 2.9-4.1 2.9-6.6S224.6 137.8 222.7 135.9z' />
		</svg>
	);
};

export const CheckMarkSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='14'
			height='11'
			fill='none'
			viewBox='0 0 14 11'
			{...props}
		>
			<path
				stroke='#fff'
				strokeLinecap='round'
				strokeLinejoin='round'
				strokeWidth='2'
				d='M13 1.333L4.75 10 1 6.06'
			></path>
		</svg>
	);
};

export const CheckMarkSmall = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='14'
		height='14'
		viewBox='0 0 14 14'
		fill='none'
	>
		<path
			d='M11.7999 3.2666L5.19995 10.1999L2.19995 7.04842'
			stroke='white'
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const ChevronDown = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			viewBox='0 0 16 8'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M1.33332 0.666747L7.99999 7.33341L14.6667 0.666748'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const CalendarIcon = (props: React.SVGProps<SVGSVGElement>) => {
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
				d='M12.667 2.667H3.333C2.597 2.667 2 3.264 2 4v9.333c0 .737.597 1.334 1.333 1.334h9.334c.736 0 1.333-.597 1.333-1.334V4c0-.736-.597-1.333-1.333-1.333zM10.667 1.333V4M5.333 1.333V4M2 6.667h12'
			></path>
		</svg>
	);
};
