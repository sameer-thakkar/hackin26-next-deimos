import * as React from 'react';

export const ChevronRightSvg = ({
	stroke = '#444444',
	...props
}: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='12'
			height='12'
			viewBox='0 0 12 12'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M3.5 11L8.5 6L3.5 1'
				stroke={stroke}
				strokeWidth='1.2'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
