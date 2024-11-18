import * as React from 'react';

export const PencilEditSvg = (props: any) => {
	return (
		<svg viewBox='0 0 12 12' {...props}>
			<path
				d='M11.808 2.688l-1.216 1.216-2.496-2.496L9.312.192A.642.642 0 0 1 9.784 0c.187 0 .344.064.472.192l1.552 1.552a.642.642 0 0 1 .192.472.642.642 0 0 1-.192.472zM0 9.504l7.376-7.376 2.496 2.496L2.496 12H0V9.504z'
				fill='#FFF'
				fillRule='evenodd'
			/>
		</svg>
	);
};

export const CrossSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg viewBox='0 0 13 13' version={'1.1'} {...props}>
			<path
				fill='#FFFFFF'
				stroke='#FFFFFF'
				strokeWidth={0.3}
				d='M1.82137108,0.35870594 C1.61003148,0.35870594 1.39839496,0.438024617 1.23713473,0.59927385 C0.914655504,0.921744824 0.914628011,1.4452206 1.23713473,1.76773556 L5.3267892,5.85738728 L1.23713473,9.94706925 C0.914628011,10.2695677 0.914655504,10.793071 1.23713473,11.115542 C1.55965519,11.4380679 2.08312546,11.4380404 2.40560743,11.115542 L6.49526191,7.02585999 L10.5849164,11.115542 C10.9074039,11.4380404 11.4308824,11.4380404 11.7533891,11.115542 C12.0758876,10.7930435 12.0758931,10.2695952 11.7533891,9.94706925 L7.66373461,5.85738728 L11.7533891,1.76773556 C12.0758931,1.4451931 12.0758876,0.921772317 11.7533891,0.59927385 C11.4308824,0.276775383 10.9074039,0.276775383 10.5849164,0.59927385 L6.49526191,4.68891733 L2.40560743,0.59927385 C2.24436645,0.438024617 2.03271343,0.358733434 1.82137108,0.35870594 Z'
				transform='translate(0 .638)'
			/>
		</svg>
	);
};

export const LongRightArrowSvg = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 31.5 31.5'
			{...props}
		>
			<path d='M21.2 5c-0.4-0.4-1.1-0.4-1.6 0 -0.4 0.4-0.4 1.1 0 1.6l8 8H1.1C0.5 14.6 0 15.1 0 15.7c0 0.6 0.5 1.1 1.1 1.1h26.6l-8 8c-0.4 0.4-0.4 1.2 0 1.6 0.4 0.4 1.2 0.4 1.6 0l10-10c0.4-0.4 0.4-1.1 0-1.6L21.2 5z' />
		</svg>
	);
};

export const RadioButtonDisabled = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='24'
		height='24'
		viewBox='0 0 24 24'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<circle cx='12' cy='12.0001' r='11.5' fill='#F0F0F0' stroke='#E2E2E2' />
	</svg>
);

export const RadioButtonSelected = (props: React.SVGProps<SVGSVGElement>) => (
	<svg viewBox='0 0 24 24' fill='none' {...props}>
		<circle cx='12' cy='12' r='12' fill='#8000FF' />
		<circle cx='12.0002' cy='12.0002' r='4.8' fill='white' />
	</svg>
);

export const RadioButtonUnselected = (props: React.SVGProps<SVGSVGElement>) => (
	<svg viewBox='0 0 24 24' fill='none' {...props}>
		<circle cx='12' cy='12' r='11.5' fill='white' stroke='#C4C4C4' />
	</svg>
);

export const VerticalLineSvg = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='1'
		height='20'
		fill='none'
		viewBox='0 0 1 20'
		{...props}
	>
		<path stroke='#fff' d='M0.5 20L0.5 0' />
	</svg>
);

export const PlusSvg = (props: React.SVGProps<SVGSVGElement>) => (
	<svg viewBox='0 0 16 16' fill='none' {...props}>
		<g clipPath='url(#clip0_4232_6680)'>
			<path
				d='M8 3.33325L8 12.6666'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M3.33334 8L12.6667 8'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_4232_6680'>
				<rect width='16' height='16' fill='white' />
			</clipPath>
		</defs>
	</svg>
);

export const PencilSvg = (props: React.SVGProps<SVGSVGElement>) => (
	<svg viewBox='0 0 16 16' fill='none' {...props}>
		<path
			d='M8 13.3333H14'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M11 2.3334C11.2652 2.06819 11.6249 1.91919 12 1.91919C12.1857 1.91919 12.3696 1.95577 12.5412 2.02684C12.7128 2.09791 12.8687 2.20208 13 2.3334C13.1313 2.46472 13.2355 2.62063 13.3066 2.79221C13.3776 2.96379 13.4142 3.14769 13.4142 3.3334C13.4142 3.51912 13.3776 3.70302 13.3066 3.8746C13.2355 4.04618 13.1313 4.20208 13 4.3334L4.66667 12.6667L2 13.3334L2.66667 10.6667L11 2.3334Z'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const PlaysIcon = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		{...props}
	>
		<path
			d='M5.52887 4.32568C5.87405 4.32568 6.15387 4.04586 6.15387 3.70068V2.51498C9.95927 2.87944 13.7908 2.87944 17.5962 2.51498V8.82837C17.5962 10.4208 16.9368 11.9004 15.8356 12.9573C15.7049 13.0827 15.625 13.2535 15.625 13.4345V13.5654C15.625 14.0589 16.1646 14.3461 16.5318 14.0164C17.9749 12.7204 18.8462 10.8489 18.8462 8.82837V2.35401C18.8462 1.70158 18.2834 1.19147 17.6341 1.25542C13.804 1.63263 9.94608 1.63263 6.11597 1.25542C5.46668 1.19147 4.90387 1.70158 4.90387 2.35401V3.70068C4.90387 4.04586 5.18369 4.32568 5.52887 4.32568Z'
			fill='#444444'
		/>
		<path
			d='M13.3173 6.10456V12.5789H14.5673V6.10456H13.3173ZM1.875 12.5789V6.10456H0.625V12.5789H1.875ZM1.71459 6.24995C5.62617 6.63518 9.56614 6.63518 13.4777 6.24995L13.3552 5.00597C9.5251 5.38318 5.66721 5.38318 1.8371 5.00597L1.71459 6.24995ZM9.53931 17.96C8.28356 18.4134 6.90875 18.4134 5.653 17.96L5.22844 19.1357C6.75856 19.6882 8.43375 19.6882 9.96387 19.1357L9.53931 17.96ZM0.625 12.5789C0.625 15.516 2.46592 18.1381 5.22844 19.1357L5.653 17.96C3.38583 17.1413 1.875 14.9894 1.875 12.5789H0.625ZM13.3173 12.5789C13.3173 14.9894 11.8065 17.1413 9.53931 17.96L9.96387 19.1357C12.7264 18.1381 14.5673 15.516 14.5673 12.5789H13.3173ZM14.5673 6.10456C14.5673 5.45213 14.0045 4.94202 13.3552 5.00597L13.4777 6.24995C13.3918 6.25841 13.3173 6.19091 13.3173 6.10456H14.5673ZM1.875 6.10456C1.875 6.19091 1.80052 6.25841 1.71459 6.24995L1.8371 5.00597C1.18781 4.94202 0.625 5.45213 0.625 6.10456H1.875Z'
			fill='#444444'
		/>
		<path
			d='M11.359 13.7148C11.473 13.389 11.3013 13.0324 10.9755 12.9184C10.6497 12.8044 10.2932 12.976 10.1792 13.3018L11.359 13.7148ZM5.01282 13.3018C4.89879 12.976 4.54224 12.8044 4.21644 12.9184C3.89064 13.0324 3.71897 13.389 3.833 13.7148L5.01282 13.3018ZM10.1792 13.3018C9.63684 14.8513 8.5619 15.5097 7.59599 15.5097C6.63008 15.5097 5.55514 14.8513 5.01282 13.3018L3.833 13.7148C4.51636 15.6672 6.00166 16.7597 7.59599 16.7597C9.19032 16.7597 10.6756 15.6672 11.359 13.7148L10.1792 13.3018Z'
			fill='#444444'
		/>
		<path
			d='M4.33598 10.7776C4.09191 11.0217 3.69618 11.0217 3.4521 10.7776C3.20802 10.5336 3.20802 10.1378 3.4521 9.89375L4.33598 10.7776ZM6.45137 9.89375C6.69545 10.1378 6.69545 10.5336 6.45137 10.7776C6.20729 11.0217 5.81156 11.0217 5.56749 10.7776L6.45137 9.89375ZM3.4521 9.89375C4.28033 9.06553 5.62314 9.06553 6.45137 9.89375L5.56749 10.7776C5.22742 10.4376 4.67605 10.4376 4.33598 10.7776L3.4521 9.89375Z'
			fill='#444444'
		/>
		<path
			d='M9.62468 10.7776C9.3806 11.0217 8.98488 11.0217 8.7408 10.7776C8.49672 10.5336 8.49672 10.1378 8.7408 9.89375L9.62468 10.7776ZM11.7401 9.89375C11.9841 10.1378 11.9841 10.5336 11.7401 10.7776C11.496 11.0217 11.1003 11.0217 10.8562 10.7776L11.7401 9.89375ZM8.7408 9.89375C9.56902 9.06553 10.9118 9.06553 11.7401 9.89375L10.8562 10.7776C10.5161 10.4376 9.96475 10.4376 9.62468 10.7776L8.7408 9.89375Z'
			fill='#444444'
		/>
	</svg>
);

export const CalendarIcon = ({
	width = '20',
	height = '20',
	color = '#666666',
}) => (
	<svg
		width={width}
		height={height}
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M15.8333 3.3335H4.16667C3.24619 3.3335 2.5 4.07969 2.5 5.00016V16.6668C2.5 17.5873 3.24619 18.3335 4.16667 18.3335H15.8333C16.7538 18.3335 17.5 17.5873 17.5 16.6668V5.00016C17.5 4.07969 16.7538 3.3335 15.8333 3.3335Z'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M13.333 1.66699V5.00032'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M6.66699 1.66699V5.00032'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M2.5 8.3335H17.5'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const ClockIcon = ({
	width = '20',
	height = '20',
	color = '#444444',
	...props
}) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={width}
		height={height}
		viewBox='0 0 19 19'
		fill='none'
		{...props}
	>
		<path
			d='M10 18.3334C14.6024 18.3334 18.3334 14.6024 18.3334 10C18.3334 5.39765 14.6024 1.66669 10 1.66669C5.39765 1.66669 1.66669 5.39765 1.66669 10C1.66669 14.6024 5.39765 18.3334 10 18.3334Z'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M9.37494 4.99997V9.99997L14.3749 12.5'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const UserIcon = ({ color = '#444444' }) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
	>
		<g clipPath='url(#clip0_274_3877)'>
			<path
				d='M16.6666 17.5V15.8333C16.6666 14.9493 16.3154 14.1014 15.6903 13.4763C15.0652 12.8512 14.2173 12.5 13.3333 12.5L6.66658 12.5C5.78253 12.5 4.93468 12.8512 4.30956 13.4763C3.68444 14.1014 3.33325 14.9493 3.33325 15.8333L3.33325 17.5'
				stroke={color}
				strokeWidth='1.25'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M10 9.16667C11.841 9.16667 13.3334 7.67428 13.3334 5.83333C13.3334 3.99238 11.841 2.5 10 2.5C8.15907 2.5 6.66669 3.99238 6.66669 5.83333C6.66669 7.67428 8.15907 9.16667 10 9.16667Z'
				stroke={color}
				strokeWidth='1.25'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_274_3877'>
				<rect width='20' height='20' fill='white' />
			</clipPath>
		</defs>
	</svg>
);
export const ChairIcon = ({ color = '#444444' }) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
	>
		<path
			d='M5.7977 3.61915C5.86642 2.6368 6.68338 1.875 7.66813 1.875H12.3724C13.3597 1.875 14.1779 2.64062 14.2433 3.62576L14.9571 14.375H5.04525L5.7977 3.61915Z'
			stroke={color}
			strokeWidth='1.25'
		/>
		<path
			d='M15.625 15C15.625 16.0355 14.7855 16.875 13.75 16.875L6.25 16.875C5.21447 16.875 4.375 16.0355 4.375 15L4.375 14.375L15.625 14.375L15.625 15Z'
			stroke={color}
			strokeWidth='1.25'
		/>
		<path
			d='M6.875 18.75C6.875 19.0952 7.15482 19.375 7.5 19.375C7.84518 19.375 8.125 19.0952 8.125 18.75H6.875ZM6.875 16.25V18.75H8.125V16.25H6.875Z'
			fill={color}
		/>
		<path
			d='M11.875 18.75C11.875 19.0952 12.1548 19.375 12.5 19.375C12.8452 19.375 13.125 19.0952 13.125 18.75H11.875ZM11.875 16.25V18.75H13.125V16.25H11.875Z'
			fill={color}
		/>
		<line
			x1='3.125'
			y1='11.875'
			x2='4.375'
			y2='11.875'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
		/>
		<line
			x1='15.625'
			y1='11.875'
			x2='16.875'
			y2='11.875'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
		/>
		<line
			x1='4.375'
			y1='15'
			x2='4.375'
			y2='11.25'
			stroke={color}
			strokeWidth='1.25'
		/>
		<line
			x1='15.625'
			y1='15'
			x2='15.625'
			y2='11.25'
			stroke={color}
			strokeWidth='1.25'
		/>
	</svg>
);

export const TickIcon = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
	>
		<path
			d='M17.5 4.16699L7.1875 15.0003L2.5 10.0761'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
export const TicketIcon = ({ color = '#666666' }) => (
	<svg
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M14.2754 12.5L17.9129 6.1375L16.0004 5C15.6331 5.20527 15.2288 5.33579 14.8108 5.38404C14.3928 5.43228 13.9694 5.39729 13.565 5.28108C13.1606 5.16488 12.7832 4.96975 12.4546 4.70697C12.126 4.44419 11.8527 4.11894 11.6504 3.75C11.4139 3.31469 11.2772 2.83219 11.2504 2.3375V2.275L9.35039 1.25L5.72539 7.625L2.08789 13.925L3.98789 15C4.44101 14.765 4.94035 14.6327 5.45039 14.6125C5.86904 14.5975 6.28655 14.6651 6.67905 14.8115C7.07154 14.958 7.43132 15.1804 7.7378 15.4659C8.04429 15.7515 8.29148 16.0947 8.46522 16.4759C8.63897 16.8571 8.73587 17.2688 8.75039 17.6875C8.75039 17.6875 8.75039 17.6875 8.75039 17.6875L10.6629 18.7875L14.2754 12.5Z'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M15.5 10.287L7 5.37451'
			stroke={color}
			strokeWidth='1.25'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const LocationPinIcon = () => (
	<svg
		width='12'
		height='12'
		viewBox='0 0 12 12'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M10.5 5C10.5 8.5 6 11.5 6 11.5C6 11.5 1.5 8.5 1.5 5C1.5 3.80653 1.97411 2.66193 2.81802 1.81802C3.66193 0.974106 4.80653 0.5 6 0.5C7.19347 0.5 8.33807 0.974106 9.18198 1.81802C10.0259 2.66193 10.5 3.80653 10.5 5Z'
			stroke='#666666'
			strokeWidth='0.75'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z'
			stroke='#666666'
			strokeWidth='0.75'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
