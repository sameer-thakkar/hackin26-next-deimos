import type { SVGProps } from 'react';
import * as React from 'react';

const WarningIcon = (props: SVGProps<SVGSVGElement>) => (
	<svg
		width='23'
		height='20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M8.575 3.216 1.516 15a1.666 1.666 0 0 0 1.425 2.5h14.117a1.667 1.667 0 0 0 1.425-2.5L11.425 3.216a1.667 1.667 0 0 0-2.85 0v0ZM10 7.5v3.333M10 14.166h.008'
			stroke='#D60404'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export default WarningIcon;
