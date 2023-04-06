import React from 'react';

const instantSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M8.667 1.333L2 9.334h6l-.667 5.334 6.667-8H8l.667-5.333z'
			></path>
		</svg>
	);
};

const runningSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			viewBox='0 0 16 16'
			fill='none'
			{...props}
		>
			<circle cx='13.5' cy='2.5' r='1.5' stroke='#444444' />
			<path
				d='M5 5.5L8.5 2L11 4.5'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M11 6.5V8.5H15.5'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M7 8.5L10.5 12L6.5 14.5'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M5.5 10.5L0.5 15.5'
				stroke='#444444'
				strokeLinecap='round'
			/>
		</svg>
	);
};

const durationSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M8 14.667A6.667 6.667 0 108 1.334a6.667 6.667 0 000 13.333z'
			></path>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M7.5 4v4l4 2'
			></path>
		</svg>
	);
};

const freeCancellationSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<g
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				clipPath='url(#clip0_524_2039)'
			>
				<path d='M7.835 15.588s5.835-2.918 5.835-7.294V3.188L7.835 1 2 3.188v5.106c0 4.376 5.835 7.293 5.835 7.293z'></path>
				<path d='M11.5 5.5l-4.313 5.556L5 8.758'></path>
			</g>
			<defs>
				<clipPath id='clip0_524_2039'>
					<path fill='#fff' d='M0 0H16V16H0z'></path>
				</clipPath>
			</defs>
		</svg>
	);
};

const transferSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				d='M3.5 12.5H2a1 1 0 01-1-1v-7a1 1 0 011-1h9.392a2 2 0 011.696.94l1.608 2.574A2 2 0 0115 8.074V11.5a1 1 0 01-1 1h-1m-7 0h4.5'
			></path>
			<path
				stroke='#444'
				d='M6 13.25a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0zM13 13.25a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0zM9.5 5.5v2a.5.5 0 00.5.5h3.5v-.362a.5.5 0 00-.071-.257l-1.283-2.138a.5.5 0 00-.43-.243H10a.5.5 0 00-.5.5zM2.5 5.5A.5.5 0 013 5h4.5a.5.5 0 01.5.5v2a.5.5 0 01-.5.5H3a.5.5 0 01-.5-.5v-2z'
			></path>
		</svg>
	);
};

const mobileSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M11.334 1.333H4.667c-.737 0-1.333.597-1.333 1.334v10.666c0 .737.596 1.334 1.333 1.334h6.667c.736 0 1.333-.597 1.333-1.333V2.667c0-.737-.597-1.333-1.333-1.333zM8 12h.007'
			></path>
		</svg>
	);
};

export const StartIcon = (props: any) => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M8.167 1.7l2.06 4.173 4.606.674L11.5 9.793l.787 4.587-4.12-2.167-4.12 2.167.786-4.587L1.5 6.547l4.607-.674L8.167 1.7z'
				fill='#FFBC00'
			/>
		</svg>
	);
};

export const StarIcon = (props: any) => (
	<svg
		width='28'
		height='28'
		viewBox='0 0 28 28'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M14.2917 2.97498L17.8967 10.2783L25.9583 11.4566L20.125 17.1383L21.5017 25.165L14.2917 21.3733L7.08167 25.165L8.45833 17.1383L2.625 11.4566L10.6867 10.2783L14.2917 2.97498Z'
			fill='#FF007A'
			stroke='#FF007A'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const taxiSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='14'
			height='16'
			fill='none'
			viewBox='0 0 14 16'
			{...props}
		>
			<path
				stroke='#444'
				d='M2.698 6.784A1.667 1.667 0 014.32 5.5h5.36c.774 0 1.446.532 1.623 1.286l.363 1.547H2.333l.365-1.549z'
			></path>
			<path
				fill='#444'
				d='M3.5 8.834h7v-1h-7v1zm9 2v2h1v-2h-1zm.333 1.666H1.167v1h11.666v-1zM1.5 12.834v-2h-1v2h1zm-.333-.334c.184 0 .333.15.333.334h-1c0 .368.298.666.667.666v-1zm11.333.334c0-.185.15-.334.333-.334v1a.667.667 0 00.667-.666h-1zm-2-4a2 2 0 012 2h1a3 3 0 00-3-3v1zm-7-1a3 3 0 00-3 3h1a2 2 0 012-2v-1z'
			></path>
			<path
				stroke='#444'
				d='M3.832 10.667a.5.5 0 11-1 0 .5.5 0 011 0zM4.5 2a1 1 0 11-2 0 1 1 0 012 0z'
			></path>
			<circle cx='10.666' cy='10.666' r='0.5' stroke='#444'></circle>
			<path
				fill='#444'
				d='M5 5.083c0-.322.26-.583.583-.583h2.833c.322 0 .584.261.584.583V5.5H5v-.417z'
			></path>
			<path
				stroke='#444'
				strokeLinecap='round'
				d='M5.001 11.666h4'
			></path>
			<path
				stroke='#444'
				d='M9.666 13h2v1a1 1 0 01-1 1v0a1 1 0 01-1-1v-1zM2.333 13h2v1a1 1 0 01-1 1v0a1 1 0 01-1-1v-1z'
			></path>
		</svg>
	);
};

export const foodSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M5 3v2.25M8.048 3v2.25M11.095 3v2.25'
			></path>
			<path
				stroke='#444'
				d='M14.493 7.5c-.043 1.46-.292 2.87-1.082 3.947C12.556 12.614 10.984 13.5 8 13.5c-2.893 0-4.47-.883-5.35-2.057-.808-1.08-1.092-2.491-1.142-3.943h12.985z'
			></path>
		</svg>
	);
};

export const headphonesSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M2 12V8a6 6 0 1112 0v4'
			></path>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M14 12.667A1.333 1.333 0 0112.667 14H12a1.333 1.333 0 01-1.333-1.333v-2A1.333 1.333 0 0112 9.334h2v3.333zm-12 0A1.333 1.333 0 003.333 14H4a1.333 1.333 0 001.333-1.333v-2A1.333 1.333 0 004 9.334H2v3.333z'
			></path>
		</svg>
	);
};

export const guideSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				strokeWidth='0.929'
				d='M8.929 14v-.928a1.857 1.857 0 00-1.858-1.858H3.357A1.857 1.857 0 001.5 13.071v.93M5 9.714A1.857 1.857 0 105 6a1.857 1.857 0 000 3.714z'
			></path>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeWidth='0.929'
				d='M9 9.5V5.321m0 0V1.282c0-.066.067-.111.129-.086l5.213 2.173a.093.093 0 01-.006.174L9 5.32z'
			></path>
		</svg>
	);
};

export const validitySvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			fill='none'
			viewBox='0 0 16 16'
			{...props}
		>
			<path
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M12.667 2.667H3.333C2.597 2.667 2 3.264 2 4v9.334c0 .736.597 1.333 1.333 1.333h9.334c.736 0 1.333-.597 1.333-1.333V4c0-.736-.597-1.333-1.333-1.333zM10.666 1.333V4M5.333 1.333V4M2 6.667h12'
			></path>
		</svg>
	);
};

export const descriptorSvg = {
	transfer: transferSvg,
	cancel: freeCancellationSvg,
	clock: durationSvg,
	instant: instantSvg,
	mobile: mobileSvg,
	skip: runningSvg,
	taxi: taxiSvg,
	food: foodSvg,
	headphones: headphonesSvg,
	guide: guideSvg,
	validity: validitySvg,
};
