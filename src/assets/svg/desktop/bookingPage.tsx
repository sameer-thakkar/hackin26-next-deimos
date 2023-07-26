import * as React from 'react';

export const CheckIconSvg = (props: any) => {
	return (
		<svg viewBox='0 0 26 26' enableBackground='new 0 0 26 26' {...props}>
			<path d='m.3,14c-0.2-0.2-0.3-0.5-0.3-0.7s0.1-0.5 0.3-0.7l1.4-1.4c0.4-0.4 1-0.4 1.4,0l.1,.1 5.5,5.9c0.2,0.2 0.5,0.2 0.7,0l13.4-13.9h0.1v-8.88178e-16c0.4-0.4 1-0.4 1.4,0l1.4,1.4c0.4,0.4 0.4,1 0,1.4l0,0-16,16.6c-0.2,0.2-0.4,0.3-0.7,0.3-0.3,0-0.5-0.1-0.7-0.3l-7.8-8.4-.2-.3z' />
		</svg>
	);
};

export const BackIconSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			x='0px'
			y='0px'
			viewBox='0 0 400.004 400.004'
			style={{
				// @ts-ignore
				enableBackground: 'new 0 0 400.004 400.004',
			}}
			xmlSpace='preserve'
			{...props}
		>
			<g>
				<path d='M382.688,182.686H59.116l77.209-77.214c6.764-6.76,6.764-17.726,0-24.485c-6.764-6.764-17.73-6.764-24.484,0L5.073,187.757 c-6.764,6.76-6.764,17.727,0,24.485l106.768,106.775c3.381,3.383,7.812,5.072,12.242,5.072c4.43,0,8.861-1.689,12.242-5.072 c6.764-6.76,6.764-17.726,0-24.484l-77.209-77.218h323.572c9.562,0,17.316-7.753,17.316-17.315 C400.004,190.438,392.251,182.686,382.688,182.686z' />
			</g>
		</svg>
	);
};

export const DoubleTickSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 594.15 594.15' {...props}>
			<path d='M448.8 161.93l-35.7-35.7-160.65 160.65 35.7 35.7L448.8 161.92zm107.1-35.7l-267.75 270.3-107.1-107.1-35.7 35.7 142.8 142.8 306-306-38.25-35.7zM0 325.13l142.8 142.8 35.7-35.7-142.8-142.8L0 325.13z' />
		</svg>
	);
};

export const ClockCircleSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 129 129' {...props}>
			<path d='M64.5 122.3c32 0 57.9-26 57.9-57.9 0-32-26-57.9-57.9-57.9S6.6 32.4 6.6 64.4c0 31.9 25.9 57.9 57.9 57.9zm0-107.7c27.5 0 49.8 22.3 49.8 49.8 0 27.5-22.3 49.8-49.8 49.8S14.7 91.8 14.7 64.4c0-27.5 22.3-49.8 49.8-49.8z' />
			<path d='M61.8 71.2h19.3c2.3 0 4.1-1.8 4.1-4.1S83.4 63 81.1 63H65.9V39.2c0-2.3-1.8-4.1-4.1-4.1s-4.1 1.8-4.1 4.1v27.9c0 2.3 1.8 4.1 4.1 4.1z' />
		</svg>
	);
};

export const TickCircleSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 129 129' {...props}>
			<path d='M40.5 61.1c-1.6-1.6-4.2-1.6-5.8 0-1.6 1.6-1.6 4.2 0 5.8l18.9 18.9c.8.8 1.8 1.2 2.9 1.2h.2c1.1-.1 2.2-.6 3-1.5L107 28.8c1.4-1.7 1.2-4.3-.5-5.8-1.7-1.4-4.3-1.2-5.8.5L56.2 76.8 40.5 61.1z' />
			<path d='M95.1 15.3c-23-14.4-52.5-11-71.7 8.2C.8 46.1.8 83 23.4 105.6c11.3 11.3 26.2 17 41 17s29.7-5.7 41-17c19.3-19.3 22.6-48.9 8.1-71.9-1.2-1.9-3.7-2.5-5.6-1.3-1.9 1.2-2.5 3.7-1.3 5.6 12.5 19.8 9.6 45.2-7 61.8-19.4 19.4-51.1 19.4-70.5 0s-19.4-51.1 0-70.5C45.7 12.8 71 9.9 90.8 22.2c1.9 1.2 4.4.6 5.6-1.3 1.2-1.9.6-4.4-1.3-5.6z' />
		</svg>
	);
};

export const ArrowUpSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 24 13' {...props}>
			<path
				fill='#545454'
				fillRule='evenodd'
				d='M0 12.246l12-12 12 12z'
			/>
		</svg>
	);
};

export const BoltIconSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='12'
			height='12'
			fill='none'
			viewBox='0 0 12 12'
			{...props}
		>
			<path fill='#FFBC00' d='M6.5 1l-5 6H6l-.5 4 5-6H6l.5-4z'></path>
		</svg>
	);
};

export const ChevronPurpleSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 14 27' {...props}>
			<path
				fill='#8000ff'
				fillRule='evenodd'
				stroke='#8000ff'
				d='M10.648 13.079L.501 24.927l1.425 1.572L13.5 13.08 1.937.499.51 2.072z'
			/>
		</svg>
	);
};

export const ChevronWhiteSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 14 27' {...props}>
			<path
				fill='#ffffff'
				fillRule='evenodd'
				stroke='#ffffff'
				d='M10.648 13.079L.501 24.927l1.425 1.572L13.5 13.08 1.937.499.51 2.072z'
			/>
		</svg>
	);
};

export const PriceIncreaseIcon = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='24'
			height='24'
			viewBox='0 0 24 24'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<rect width='24' height='24' rx='12' fill='#FFD8D8' />
			<path
				d='M8 16L16 8'
				stroke='#EF0404'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M8 8H16V16'
				stroke='#EF0404'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const PriceDecreaseIcon = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='24'
			height='24'
			viewBox='0 0 24 24'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<rect width='24' height='24' rx='12' fill='#DBFDDB' />
			<path
				d='M8.00037 8L16.0004 16'
				stroke='#088943'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M8.00037 16L16.0004 16L16.0004 8'
				stroke='#088943'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const ChevronRightPurpleIcon = (
	props: React.SVGProps<SVGSVGElement>,
) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 10 10'
			fill='none'
			{...props}
		>
			<path
				d='M2.91699 9.16665L7.08366 4.99998L2.91699 0.833313'
				stroke='#8000FF'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
