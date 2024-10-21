import * as React from 'react';

import { COLORS } from '@headout/fresh-aer';

export const MinusSVG = (
	props: React.JSX.IntrinsicAttributes &
		React.SVGProps<SVGSVGElement> & {
			disabled?: boolean;
		},
) => (
	<svg
		width={12}
		height={2}
		viewBox='0 0 12 2'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M1.33325 1L10.6666 1'
			stroke={props.disabled ? COLORS.GRAY.G5 : COLORS.BRAND_COLORS.PURPS}
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
