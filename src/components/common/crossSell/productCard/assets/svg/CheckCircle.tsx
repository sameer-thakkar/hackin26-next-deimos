import * as React from 'react';

export const CheckCircleSVG = (
	props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
	<svg
		width={24}
		height={24}
		viewBox='0 0 24 24'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<g clipPath='url(#clip0_2485_31667)'>
			<ellipse
				cx={12.1102}
				cy={12.66}
				rx={10.659}
				ry={10.66}
				fill='#088229'
			/>
			<path
				d='M17.816 8L9.20265 16.3824L6.61865 13.8702'
				stroke='#E9FEE9'
				strokeWidth={1.938}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_2485_31667'>
				<rect
					width={23.256}
					height={23.26}
					fill='white'
					transform='translate(0.482422 0.689941)'
				/>
			</clipPath>
		</defs>
	</svg>
);
