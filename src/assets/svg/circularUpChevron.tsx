import { SVGProps } from 'react';

export const CircularUpChevron = (props: SVGProps<SVGSVGElement>) => (
	<svg
		width='24'
		height='24'
		viewBox='0 0 24 24'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<rect
			width='24'
			height='24'
			rx='12'
			transform='matrix(1 0 0 -1 0 24)'
			fill='#F3E9FF'
		/>
		<g clip-path='url(#clip0_106_40309)'>
			<path
				d='M17 10.5L12 15.5L7 10.5'
				stroke='#8000FF'
				stroke-linecap='round'
				stroke-linejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_106_40309'>
				<rect
					width='12'
					height='12'
					fill='white'
					transform='matrix(-4.37114e-08 -1 -1 4.37114e-08 18 19)'
				/>
			</clipPath>
		</defs>
	</svg>
);
