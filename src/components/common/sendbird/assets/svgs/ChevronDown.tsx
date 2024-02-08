import * as React from 'react';

const ChevronDown = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		viewBox='0 0 24 24'
		fill='none'
		{...props}
	>
		<g clipPath='url(#clip0_1490_22862)'>
			<path
				d='M2 7.00097L12 17.001L22 7.00098'
				stroke='white'
				strokeWidth={2.5}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_1490_22862'>
				<rect
					width={24}
					height={24}
					fill='white'
					transform='translate(0 24) rotate(-90)'
				/>
			</clipPath>
		</defs>
	</svg>
);

export { ChevronDown };
