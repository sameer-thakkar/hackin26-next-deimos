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

export const descriptorSvg = {
	transfer: transferSvg,
	'circle-cancel': freeCancellationSvg,
	clock: durationSvg,
	showTicket: showTicket,
	instant: instantSvg,
	mobile: mobileSvg,
	skip: runningSvg,
	wallet: cashbackSvg,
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
