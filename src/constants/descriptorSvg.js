import React from 'react';

const instantSvg = props => {
	return (
		<svg width={14} height={16} viewBox='0 0 14 16' fill='none' {...props}>
			<path
				d='M7.667 1.333L1 9.334h6l-.667 5.334 6.667-8H7l.667-5.333z'
				stroke='#444'
				fill='#fff'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

const showTicket = props => {
	return (
		<svg width={14} height={16} viewBox='0 0 14 16' fill='none' {...props}>
			<path
				d='M7.667 1.333L1 9.334h6l-.667 5.334 6.667-8H7l.667-5.333z'
				stroke='#444'
				fill='#fff'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

const runningSvg = props => {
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

const cashbackSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M14 2.667H2C1.263 2.667.667 3.263.667 4v8c0 .736.596 1.333 1.333 1.333h12c.736 0 1.333-.597 1.333-1.333V4c0-.737-.597-1.333-1.333-1.333zM11 6h4M11 6v4M11 10h4'
				stroke='#444'
				fill='#fff'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

const durationSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M8 14.667A6.667 6.667 0 108 1.334a6.667 6.667 0 000 13.333z'
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M7.5 4v4l4 2'
				stroke='#444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

const freeCancellationSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<g
				clipPath='url(#prefix__clip0)'
				stroke='#444'
				strokeLinecap='round'
				fill='#fff'
				strokeLinejoin='round'
			>
				<path d='M7.835 15.588s5.835-2.918 5.835-7.294V3.188L7.835 1 2 3.188v5.106c0 4.376 5.835 7.293 5.835 7.293z' />
				<path d='M11.5 5.5l-4.313 5.556L5 8.758' />
			</g>
			<defs>
				<clipPath id='prefix__clip0'>
					<path fill='#fff' d='M0 0h16v16H0z' />
				</clipPath>
			</defs>
		</svg>
	);
};

const transferSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M14 6H2M2 6l4-4M2 10h12M14 10l-4 4'
				stroke='#444'
				fill='#fff'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

const mobileSvg = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' {...props}>
			<path
				d='M11.334 1.333H4.667c-.737 0-1.333.597-1.333 1.334v10.666c0 .737.596 1.334 1.333 1.334h6.667c.736 0 1.333-.597 1.333-1.333V2.667c0-.737-.597-1.333-1.333-1.333zM8 12h.007'
				stroke='#444'
				strokeLinecap='round'
				fill='#fff'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const StartIcon = props => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<path
				d='M8.167 1.7l2.06 4.173 4.606.674L11.5 9.793l.787 4.587-4.12-2.167-4.12 2.167.786-4.587L1.5 6.547l4.607-.674L8.167 1.7z'
				fill='#FFBC00'
			/>
		</svg>
	);
};

export const StarIcon = props => (
	<svg
		width='19'
		height='18'
		viewBox='0 0 19 18'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M9.20833 1.125L11.7833 6.34167L17.5417 7.18333L13.375 11.2417L14.3583 16.975L9.20833 14.2667L4.05833 16.975L5.04167 11.2417L0.875 7.18333L6.63333 6.34167L9.20833 1.125Z'
			fill='#FF007A'
			stroke='#FF007A'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const taxiSvg = props => {
	return (
		<svg
			width={16}
			height={16}
			viewBox='0 0 488 488'
			xmlSpace='preserve'
			{...props}
		>
			<g transform='translate(0 -540.36)'>
				<path d='M96.5,834.56c19.7,0,35.2-15.5,35.3-35.3c0-19.5-15.9-35.3-35.3-35.3c-19.8,0-35.3,15.5-35.3,35.3      C61.2,819.36,76.4,834.56,96.5,834.56z M96.5,784.06c8.2,0,15.2,7,15.3,15.3c0,8.7-6.6,15.3-15.3,15.3c-9.2,0-15.3-6.2-15.3-15.3      C81.2,790.66,87.8,784.06,96.5,784.06z' />
				<path d='M391.1,834.56c20.3,0,35.7-15.2,35.7-35.3c0-19.5-16-35.3-35.7-35.3c-19.2,0-34.8,15.9-34.8,35.3      C356.3,819.06,371.6,834.56,391.1,834.56z M391.1,784.06c8.8,0,15.7,6.7,15.7,15.3c0,8.9-6.6,15.3-15.7,15.3      c-8.4,0-14.8-6.6-14.8-15.3C376.3,791.06,383.1,784.06,391.1,784.06z' />
				<path d='M478,856.46L478,856.46l-10.3,0v-112.8c0-3.4-1.7-6.5-4.5-8.3l-28-18.6l-39.6-119.6c-1.4-4.1-5.2-6.9-9.5-6.9h-62.4      c-4.2-12.1-16.2-21.3-29.6-21.3h-101c-13.3,0-24.9,9.1-28.9,21.3h-63.1c-4.3,0-8.1,2.8-9.5,6.9L52,716.76l-27.3,18.6      c-2.7,1.9-4.4,5-4.4,8.3v112.8H10c-5.5,0-10,4.5-10,10v41c0,5.5,4.5,10,10,10h51v72.3c0,5.5,4.5,10,10,10h50.5      c5.5,0,10-4.5,10-10v-72.4h224.2v72.3c0,5.5,4.5,10,10,10H417c5.5,0,10-4.5,10-10v-72.3h51c5.5,0,10-4.5,10-10v-41      C488,860.96,483.5,856.46,478,856.46z M193.1,588.96H294c5.6,0,11.2,5.2,11.2,10.5c0,5.7-5.1,10.5-11.2,10.5H193.1      c-5.9,0-10.3-4.5-10.3-10.5C182.8,594.46,187,588.96,193.1,588.96z M108.4,610.26L108.4,610.26h56.1      c4.2,11.8,15.6,20.5,28.6,20.5h101.7c12.7,0,24.2-8.8,28.5-20.5h55.4l34.1,102.8H74.3L108.4,610.26z M63.5,733.06h360.2      l23.9,15.8v107.5H40.3c0,0,0-107.5,0-107.5L63.5,733.06z M111.5,979.76H81v-61.9h30.5V979.76z M407,979.76h-31.3v-61.9H407      V979.76z M20,897.36v-21h10.3h427.3h10.3v21H20z' />
			</g>
		</svg>
	);
};

export const descriptorSvg = {
	transfer: transferSvg,
	'circle-cancel': freeCancellationSvg,
	clock: durationSvg,
	showTicket: showTicket,
	instant: instantSvg,
	mobile: mobileSvg,
	skip: runningSvg,
	wallet: cashbackSvg,
	taxi: taxiSvg,
};
