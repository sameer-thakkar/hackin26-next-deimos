import * as React from 'react';

export const SearchIcon = ({ stroke, ...props }: any) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='16'
		height='16'
		fill='none'
		viewBox='0 0 16 16'
		{...props}
	>
		<path
			stroke={stroke || 'white'}
			strokeLinecap='round'
			strokeLinejoin='round'
			strokeWidth='1.4'
			d='M7.333 12.667A5.333 5.333 0 107.333 2a5.333 5.333 0 000 10.667zM14 14l-2.9-2.9'
		></path>
	</svg>
);
