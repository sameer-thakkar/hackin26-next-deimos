import * as React from 'react';

export const CreditCvvSvg = (props: any) => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<g clipPath='url(#clipCvv)'>
				<g clipPath='url(#clip1)'>
					<path
						d='M14.0003 2.66651L2.00033 2.6665C1.26395 2.6665 0.666992 3.26346 0.666992 3.99984L0.666991 11.9998C0.66699 12.7362 1.26394 13.3332 2.00032 13.3332L14.0003 13.3332C14.7367 13.3332 15.3337 12.7362 15.3337 11.9998L15.3337 3.99984C15.3337 3.26346 14.7367 2.66651 14.0003 2.66651Z'
						stroke='#545454'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M0.666992 5.6665L15.3337 5.66651'
						stroke='#545454'
						strokeWidth={2}
						strokeLinejoin='round'
					/>
					<path
						d='M11 9L13 9'
						stroke='#8000ff'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</g>
			</g>
			<defs>
				<clipPath id='clipCvv'>
					<rect width={16} height={16} fill='white' />
				</clipPath>
				<clipPath id='clip1'>
					<rect width={16} height={16} fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};
