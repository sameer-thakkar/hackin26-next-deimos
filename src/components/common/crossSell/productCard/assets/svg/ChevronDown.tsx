import * as React from 'react';

export const ChevronDown = (
	props: React.JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
	<svg
		width={10}
		height={10}
		viewBox='0 0 11 11'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<g clipPath='url(#clip0_8124_14879)'>
			<path
				d='M1.17617 3.09839L5.2595 7.18172L9.34283 3.09839'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_8124_14879'>
				<rect
					width={9.8}
					height={9.8}
					fill='white'
					transform='translate(0.359619 0.23999)'
				/>
			</clipPath>
		</defs>
	</svg>
);
