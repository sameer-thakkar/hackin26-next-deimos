import * as React from 'react';

export const GlobeIcon = ({
    isMobile,
    stroke,
    ...props
}: any) => (
	<svg
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M7.99992 14.6667C11.6818 14.6667 14.6666 11.6819 14.6666 8C14.6666 4.3181 11.6818 1.33334 7.99992 1.33334C4.31802 1.33334 1.33325 4.3181 1.33325 8C1.33325 11.6819 4.31802 14.6667 7.99992 14.6667Z'
			stroke={stroke ? stroke : isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M1.33325 8L14.6666 8'
			stroke={stroke ? stroke : isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M7.99992 1.33334C9.66744 3.1589 10.6151 5.52803 10.6666 8C10.6151 10.472 9.66744 12.8411 7.99992 14.6667C6.3324 12.8411 5.38475 10.472 5.33325 8C5.38475 5.52803 6.3324 3.1589 7.99992 1.33334V1.33334Z'
			stroke={stroke ? stroke : isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
