import React from 'react';

export const Chevron = ({
	orientation = 'down',
	strokeColor = '#444',
	height = '8',
	width = '16',
}) => {
	let transform = '';
	switch (orientation) {
		case 'down':
			break;
		case 'up':
			transform = `transform: rotate(180deg);`;
			break;
		case 'right':
			transform = `transform: rotate(-90deg);`;
			break;
		case 'left':
			transform = `transform: rotate(90deg);`;
			break;
		default:
			break;
	}

	return (
		<svg
			css={transform}
			width={width}
			height={height}
			viewBox='0 0 16 8'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			className='chevron'
		>
			<path
				d='M1.33341 0.666686L8.00008 7.33335L14.6667 0.666687'
				stroke={strokeColor}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const ChevronBack = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M14.1666 1.66671L5.83329 10L14.1666 18.3334'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const ChevronBordered = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='40'
		height='40'
		viewBox='0 0 40 40'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<circle cx='20' cy='20' r='19.5' fill='white' stroke='#E2E2E2' />
		<path
			d='M16.6665 28.3333L24.9998 20L16.6665 11.6666'
			stroke='#444444'
			strokeWidth='1.5'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const PlaySvg = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='24'
		height='24'
		viewBox='0 0 24 24'
	>
		<path d='M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18a1 1 0 000-1.69L9.54 5.98A.998.998 0 008 6.82z'></path>
	</svg>
);

export const InstagramIconSvg = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='12'
		height='13'
		viewBox='0 0 12 13'
		fill='none'
	>
		<g clipPath='url(#clip0_10188_16880)'>
			<path
				d='M9.16338 12.1809L2.84759 12.1869C1.45811 12.1882 0.320324 11.0526 0.318745 9.66313L0.312745 3.34734C0.311482 1.95787 1.44706 0.82008 2.83653 0.818501L9.15232 0.812501C10.5418 0.811238 11.6796 1.94682 11.6812 3.33629L11.6872 9.65208C11.6887 11.0419 10.5529 12.1797 9.16338 12.1809Z'
				fill='url(#paint0_radial_10188_16880)'
			/>
			<path
				d='M9.16338 12.1809L2.84759 12.1869C1.45811 12.1882 0.320324 11.0526 0.318745 9.66313L0.312745 3.34734C0.311482 1.95787 1.44706 0.82008 2.83653 0.818501L9.15232 0.812501C10.5418 0.811238 11.6796 1.94682 11.6812 3.33629L11.6872 9.65208C11.6887 11.0419 10.5529 12.1797 9.16338 12.1809Z'
				fill='url(#paint1_radial_10188_16880)'
			/>
			<path
				d='M6.00008 8.7106C4.78145 8.7106 3.78955 7.71902 3.78955 6.50008C3.78955 5.28113 4.78145 4.28955 6.00008 4.28955C7.21871 4.28955 8.2106 5.28113 8.2106 6.50008C8.2106 7.71902 7.21871 8.7106 6.00008 8.7106ZM6.00008 4.92113C5.12945 4.92113 4.42113 5.62945 4.42113 6.50008C4.42113 7.37071 5.12945 8.07902 6.00008 8.07902C6.87071 8.07902 7.57902 7.37071 7.57902 6.50008C7.57902 5.62945 6.87071 4.92113 6.00008 4.92113Z'
				fill='white'
			/>
			<path
				d='M8.36846 4.60508C8.63007 4.60508 8.84214 4.39301 8.84214 4.1314C8.84214 3.86979 8.63007 3.65771 8.36846 3.65771C8.10685 3.65771 7.89478 3.86979 7.89478 4.1314C7.89478 4.39301 8.10685 4.60508 8.36846 4.60508Z'
				fill='white'
			/>
			<path
				d='M7.89478 10.6051H4.1053C2.88667 10.6051 1.89478 9.61348 1.89478 8.39453V4.60506C1.89478 3.38611 2.88667 2.39453 4.1053 2.39453H7.89478C9.11341 2.39453 10.1053 3.38611 10.1053 4.60506V8.39453C10.1053 9.61348 9.11341 10.6051 7.89478 10.6051ZM4.1053 3.02611C3.23467 3.02611 2.52635 3.73443 2.52635 4.60506V8.39453C2.52635 9.26516 3.23467 9.97348 4.1053 9.97348H7.89478C8.76541 9.97348 9.47372 9.26516 9.47372 8.39453V4.60506C9.47372 3.73443 8.76541 3.02611 7.89478 3.02611H4.1053Z'
				fill='white'
			/>
		</g>
		<defs>
			<radialGradient
				id='paint0_radial_10188_16880'
				cx='0'
				cy='0'
				r='1'
				gradientUnits='userSpaceOnUse'
				gradientTransform='translate(4.54117 12.1951) scale(14.1786 14.1786)'
			>
				<stop stopColor='#FFDD55' />
				<stop offset='0.328' stopColor='#FF543F' />
				<stop offset='0.348' stopColor='#FC5245' />
				<stop offset='0.504' stopColor='#E64771' />
				<stop offset='0.643' stopColor='#D53E91' />
				<stop offset='0.761' stopColor='#CC39A4' />
				<stop offset='0.841' stopColor='#C837AB' />
			</radialGradient>
			<radialGradient
				id='paint1_radial_10188_16880'
				cx='0'
				cy='0'
				r='1'
				gradientUnits='userSpaceOnUse'
				gradientTransform='translate(2.14306 0.670491) scale(9.41463 6.27297)'
			>
				<stop stopColor='#4168C9' />
				<stop offset='0.999' stopColor='#4168C9' stopOpacity='0' />
			</radialGradient>
			<clipPath id='clip0_10188_16880'>
				<rect
					width='12'
					height='12'
					fill='white'
					transform='translate(0 0.5)'
				/>
			</clipPath>
		</defs>
	</svg>
);

export const ImageSvg = (props: Record<string, any>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='24'
		height='24'
		fill='none'
		viewBox='0 0 16 16'
		{...props}
	>
		<path
			stroke='#444'
			strokeLinecap='round'
			strokeLinejoin='round'
			d='M12.667 2H3.333C2.597 2 2 2.597 2 3.333v9.334C2 13.403 2.597 14 3.333 14h9.334c.736 0 1.333-.597 1.333-1.333V3.333C14 2.597 13.403 2 12.667 2z'
		></path>
		<path
			stroke='#444'
			strokeLinecap='round'
			strokeLinejoin='round'
			d='M5.667 6.667a1 1 0 100-2 1 1 0 000 2zM14 10l-3.333-3.333L3.333 14'
		></path>
	</svg>
);
