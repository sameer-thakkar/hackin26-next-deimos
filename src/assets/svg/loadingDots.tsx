import * as React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

export const LoadingDotsWithSVGAnimation = (
	props: React.SVGProps<SVGSVGElement>,
) => (
	<svg
		id='L5'
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
		viewBox='0 0 100 100'
		{...props}
	>
		<circle
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={20}
			cy={50}
			r={8}
		>
			<animateTransform
				attributeName='transform'
				dur='.7s'
				type='translate'
				values='0 6 ; 0 -6; 0 6'
				repeatCount='indefinite'
				begin={0.1}
			/>
		</circle>
		<circle
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={50}
			cy={50}
			r={8}
		>
			<animateTransform
				attributeName='transform'
				dur='.7s'
				type='translate'
				values='0 6 ; 0 -6; 0 6'
				repeatCount='indefinite'
				begin={0.25}
			/>
		</circle>
		<circle
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={80}
			cy={50}
			r={8}
		>
			<animateTransform
				attributeName='transform'
				dur='.7s'
				type='translate'
				values='0 6 ; 0 -6; 0 6'
				repeatCount='indefinite'
				begin={0.4}
			/>
		</circle>
	</svg>
);

const bounce = keyframes`
  0%, 100% {
    transform: translateY(6px) translateZ(0);
  }
  50% {
    transform: translateY(-6px) translateZ(0);
  }
`;

const Dot = styled.circle`
	animation: ${bounce} 0.7s infinite;
	will-change: transform;
	shape-rendering: auto;
`;

const LoadingDots = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		id='L5'
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
		viewBox='0 0 100 100'
		{...props}
	>
		<Dot
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={20}
			cy={50}
			r={8}
			style={{ animationDelay: '0.1s' }}
		/>
		<Dot
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={50}
			cy={50}
			r={8}
			style={{ animationDelay: '0.25s' }}
		/>
		<Dot
			fill={props?.fill || '#fff'}
			stroke={props?.stroke || '#fff'}
			cx={80}
			cy={50}
			r={8}
			style={{ animationDelay: '0.4s' }}
		/>
	</svg>
);

export default LoadingDots;
