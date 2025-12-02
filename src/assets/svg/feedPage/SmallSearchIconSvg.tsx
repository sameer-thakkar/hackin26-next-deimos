import * as React from 'react';

export const SmallSearchIconSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='24'
			height='24'
			fill='none'
			viewBox='0 0 24 24'
			aria-hidden='true'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35'
			></path>
		</svg>
	);
};
