import * as React from 'react';

import { COLORS } from '@headout/fresh-aer';

export const PlusSVG = (
	props: React.JSX.IntrinsicAttributes &
		React.SVGProps<SVGSVGElement> & {
			disabled?: boolean;
		},
) => (
	<svg
		width={12}
		height={12}
		viewBox='0 0 12 12'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M5.99992 1.33337V10.6667M1.33325 6.00004H10.6666'
			stroke={props.disabled ? COLORS.GRAY.G5 : COLORS.BRAND_COLORS.PURPS}
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
