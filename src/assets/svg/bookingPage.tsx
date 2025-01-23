import * as React from 'react';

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
