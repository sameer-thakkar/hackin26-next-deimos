import React from 'react';

export const StackedCardSvg = (props: any) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='55'
		height='52'
		fill='none'
		viewBox='0 0 55 52'
		{...props}
	>
		<rect
			width='43'
			height='43'
			x='11.754'
			y='3.879'
			fill='#888'
			stroke='#fff'
			rx='4.5'
			transform='rotate(4.5 11.754 3.88)'
		></rect>
		<rect
			width='43'
			height='43'
			x='5.122'
			y='0.663'
			fill='#C4C4C4'
			stroke='#fff'
			rx='4.5'
			transform='rotate(1.5 5.122 .663)'
		></rect>
		<rect
			width='43'
			height='43'
			x='0.217'
			y='8.701'
			fill='#9F9F9F'
			stroke='#fff'
			rx='4.5'
			transform='rotate(-8 .217 8.7)'
		></rect>
	</svg>
);
