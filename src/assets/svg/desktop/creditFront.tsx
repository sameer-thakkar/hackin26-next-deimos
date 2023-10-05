import * as React from 'react';

export const CreditFrontSvg = (props: any) => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<g clipPath='url(#clipCreditFront)'>
				<path
					d='M14.0003 2.6665L2.00033 2.6665C1.26395 2.6665 0.666992 3.26346 0.666992 3.99984L0.666992 11.9998C0.666992 12.7362 1.26395 13.3332 2.00033 13.3332L14.0003 13.3332C14.7367 13.3332 15.3337 12.7362 15.3337 11.9998L15.3337 3.99984C15.3337 3.26346 14.7367 2.6665 14.0003 2.6665Z'
					stroke='#545454'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M0.666992 6.6665L15.3337 6.6665'
					stroke='#545454'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
			</g>
			<defs>
				<clipPath id='clipCreditFront'>
					<rect width={16} height={16} fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};
