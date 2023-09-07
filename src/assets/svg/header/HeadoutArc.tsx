import React from 'react';

const HeadoutArc = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='472'
			height='60'
			viewBox='60 0 350 60'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<g clip-path='url(#clip0_712_37433)'>
				<path
					d='M17.3955 148.408C35.7838 102.516 68.1486 63.5751 109.903 37.1034C151.658 10.6317 200.685 -2.02792 250.036 0.918638C299.387 3.86519 346.559 22.2684 384.867 53.5204C423.175 84.7723 450.677 127.288 463.474 175.042'
					stroke='url(#paint0_linear_712_37433)'
				/>
			</g>
			<defs>
				<linearGradient
					id='paint0_linear_712_37433'
					x1='72.6154'
					y1='57.9527'
					x2='392.402'
					y2='61.4438'
					gradientUnits='userSpaceOnUse'
				>
					<stop stop-color='#8000FF' stop-opacity='0' />
					<stop offset='0.494791' stop-color='#8000FF' />
					<stop offset='1' stop-color='#8000FF' stop-opacity='0' />
				</linearGradient>
				<clipPath id='clip0_712_37433'>
					<rect width='472' height='60' fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};

export default HeadoutArc;
