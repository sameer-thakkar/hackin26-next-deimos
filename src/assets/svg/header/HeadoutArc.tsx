import React from 'react';

const HeadoutArc = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='177'
			height='9'
			viewBox='0 0 177 9'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M176.917 6.23435C118.568 -2.17945 59.306 -2.07635 0.986328 6.54042L1.27887 8.52039C59.4069 -0.0680618 118.474 -0.170823 176.632 8.21533L176.917 6.23435Z'
				fill='url(#paint0_linear_936_18640)'
			/>
			<defs>
				<linearGradient
					id='paint0_linear_936_18640'
					x1='180'
					y1='0'
					x2='-8.49985'
					y2='0'
					gradientUnits='userSpaceOnUse'
				>
					<stop stop-color='white' />
					<stop offset='0.515625' stop-color='#DFBFFF' />
					<stop offset='1' stop-color='white' />
				</linearGradient>
			</defs>
		</svg>
	);
};

export default HeadoutArc;
