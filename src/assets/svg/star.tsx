import * as React from 'react';

import colors from 'Static/typography/colors';

export const StarFullSvg = ({
	height = 16,
	width = 16,
	color = colors.CANDY_1,
}: {
	height?: number;
	width?: number;
	color?: string;
}) => {
	return (
		<svg
			width={width}
			height={height}
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			role='none'
			aria-hidden='true'
		>
			<path
				d='M8.16667 1.69995L10.2267 5.87328L14.8333 6.54662L11.5 9.79328L12.2867 14.38L8.16667 12.2133L4.04667 14.38L4.83333 9.79328L1.5 6.54662L6.10667 5.87328L8.16667 1.69995Z'
				fill={color}
				stroke={color}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const StarHalfSvg = ({ fill, otherProps }: any) => {
	return (
		<svg viewBox='0 0 19 18' {...otherProps} aria-hidden='true'>
			<g stroke='none' strokeWidth={1} fill='none' fillRule='evenodd'>
				<g transform='translate(-154.000000, -83.000000)'>
					<g transform='translate(154.000000, 83.000000)'>
						<path
							d='M9,14.9983037 L9.0015564,14.9973985 L14.2431108,17.7559529 C14.3987732,17.8461423 14.5470236,17.8912363 14.6878595,17.8912363 C14.8361124,17.8912363 14.9491507,17.8367477 15.0269819,17.7277688 C15.1048131,17.61879 15.1437287,17.4853867 15.1437287,17.3275552 C15.1437287,17.2298499 15.1400227,17.1546932 15.1326107,17.1020828 L14.1763976,11.4652717 L18.2125024,7.47441002 C18.4052274,7.27900046 18.5015886,7.09862396 18.5015886,6.93327546 C18.5015886,6.65519292 18.2940421,6.48233168 17.878939,6.41468923 L12.2973307,5.5917145 L9.54125588,0.461218322 C9.40041751,0.153072185 9.22393198,0.00328063965 9.0015564,0.00328063965 L9,0.00328308745 L9,14.9983037 Z'
							fill='#EBEBEB'
						/>
						<path
							d='M9,14.9983037 L4.25847781,17.7559529 C4.09540338,17.8461423 3.94715547,17.8912363 3.81372913,17.8912363 C3.65806671,17.8912363 3.5413199,17.8367477 3.4634887,17.7277688 C3.38565749,17.61879 3.34674189,17.4853867 3.34674189,17.3275552 C3.34674189,17.2824606 3.35415391,17.2073039 3.36898044,17.1020828 L4.32519099,11.4652717 L0.277968488,7.47441002 C0.0926552745,7.27148267 0,7.09110869 0,6.93327546 C0,6.65519292 0.207547809,6.48233168 0.622649653,6.41468923 L6.20425798,5.5917145 L8.45161899,0.461218322 C8.59212867,0.153791354 8.77830949,0.00398068662 9,0.00328308745 L9,14.9983037 Z'
							id='Combined-Shape'
							fill={fill ?? '#FFBB58'}
						/>
					</g>
				</g>
			</g>
		</svg>
	);
};
export const StarEmptySvg = () => {
	return (
		<svg
			width='16'
			height='16'
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			aria-hidden='true'
		>
			<path
				d='M8.16667 1.69995L10.2267 5.87328L14.8333 6.54662L11.5 9.79328L12.2867 14.38L8.16667 12.2133L4.04667 14.38L4.83333 9.79328L1.5 6.54662L6.10667 5.87328L8.16667 1.69995Z'
				stroke='#e5006e'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const StarGlow = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='22'
		height='25'
		viewBox='0 0 22 25'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M11 0L12.9445 10.2903L22 12.5L12.9445 14.7097L11 25L9.05546 14.7097L0 12.5L9.05546 10.2903L11 0Z'
			fill='url(#paint0_linear_10321_5983)'
		/>
		<defs>
			<linearGradient
				id='paint0_linear_10321_5983'
				x1='3.57018'
				y1='-1.19926e-07'
				x2='10.6471'
				y2='25.0995'
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#8000FF' />
				<stop offset='1' stopColor='#BE7DFF' />
			</linearGradient>
		</defs>
	</svg>
);

export const PlusStar = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='10'
		height='11'
		viewBox='0 0 10 11'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M5.00675 0.950235C5.0152 0.84593 5.16729 0.845135 5.17902 0.949123C5.44082 3.26885 7.30663 5.08722 9.63303 5.28099L9.70067 5.28662C9.80801 5.29556 9.80663 5.45237 9.69953 5.46374C7.33393 5.71496 5.44868 7.58083 5.1884 9.94544L5.18104 10.0123C5.16938 10.1182 5.01457 10.1158 5.0063 10.0096L4.98707 9.76251C4.81311 7.52809 3.06039 5.74088 0.829778 5.52343C0.730874 5.51379 0.731631 5.36961 0.830452 5.35915C3.06069 5.12313 4.81364 3.33254 4.99484 1.09717L5.00675 0.950235Z'
			fill='white'
		/>
	</svg>
);
