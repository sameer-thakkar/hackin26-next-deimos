import * as React from 'react';

export const LineSvg = (props: any) => {
	return (
		<svg
			width='1'
			height='16'
			viewBox='0 0 1 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<line
				x1='0.5'
				y1='2.18557e-08'
				x2='0.499999'
				y2='16'
				stroke='#E2E2E2'
			/>
		</svg>
	);
};
