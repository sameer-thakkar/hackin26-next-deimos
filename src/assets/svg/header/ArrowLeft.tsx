import type { SVGProps } from 'react';

export const ArrowLeft = ({
	stroke = 'white',
	...props
}: { stroke?: string } & SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		{...props}
	>
		<path
			d='M17.5 10L2.5 10'
			stroke={stroke}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M10 17.5L2.5 10L10 2.5'
			stroke={stroke}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
