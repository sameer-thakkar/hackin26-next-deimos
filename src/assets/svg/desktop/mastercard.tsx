import * as React from 'react';

export const MastercardSvg = props => {
	return (
		<svg width={28} height={16} viewBox='0 0 28 16' fill='none' {...props}>
			<g clipPath='url(#clip0)'>
				<path d='M0.666992 0H27.867V16H0.666992V0Z' fill='white' />
				<path
					opacity={0.8}
					d='M9.09945 16C13.6061 16 17.2595 12.4183 17.2595 8C17.2595 3.58172 13.6061 0 9.09945 0C4.59281 0 0.939453 3.58172 0.939453 8C0.939453 12.4183 4.59281 16 9.09945 16Z'
					fill='#CC0000'
				/>
				<path
					opacity={0.8}
					d='M19.2996 16C23.8063 16 27.4596 12.4183 27.4596 8C27.4596 3.58172 23.8063 0 19.2996 0C14.793 0 11.1396 3.58172 11.1396 8C11.1396 12.4183 14.793 16 19.2996 16Z'
					fill='#FF9900'
				/>
			</g>
			<defs>
				<clipPath id='clip0'>
					<rect
						width={27.2}
						height={16}
						fill='white'
						transform='translate(0.666992)'
					/>
				</clipPath>
			</defs>
		</svg>
	);
};
