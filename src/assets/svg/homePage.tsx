import type { SVGProps } from 'react';

export const Arrow = (
	props: JSX.IntrinsicAttributes &
		SVGProps<SVGSVGElement> & {
			pathStroke?: string;
			height?: number;
			width?: number;
		},
) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={props?.width ?? '16'}
		height={props?.height ?? '16'}
		fill='none'
		viewBox='0 0 16 16'
		{...props}
	>
		<path
			stroke={props?.pathStroke ?? '#888'}
			strokeLinecap='round'
			strokeLinejoin='round'
			d='M2 8h12M8 2l6 6-6 6'
		/>
	</svg>
);

export const ArrowLarge = (
	props: JSX.IntrinsicAttributes &
		SVGProps<SVGSVGElement> & { pathStroke?: string },
) => (
	<svg
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M17.5 10L2.5 10'
			stroke={props?.pathStroke ?? '#444444'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M10 17.5L2.5 10L10 2.5'
			stroke={props?.pathStroke ?? '#444444'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
