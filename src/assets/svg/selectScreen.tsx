export const TickSvg = (props: any) => (
	<svg viewBox='0 0 17 13' fill='none' {...props} aria-hidden='true'>
		<path
			d='M16 1L5.6875 11.8333L1 6.90909'
			stroke='#8000ff'
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const SeatmapTickSvg = ({
	width,
	height,
	id,
}: {
	width: number;
	height: number;
	id?: string;
}) => (
	<svg
		viewBox='267.474 82.995 12 12'
		xmlns='http://www.w3.org/2000/svg'
		width={width}
		height={height}
		className='seatmap-tick-svg'
	>
		<circle
			xmlns='http://www.w3.org/2000/svg'
			className={id}
			r='6'
			cx='273.474'
			cy='88.995'
			fill='#ECECEF'
			transform='matrix(1, 0, 0, 1, 2.842170943040401e-14, 5.684341886080802e-14)'
		/>
		<path
			id={`${id}-tick`}
			fillRule='evenodd'
			clipRule='evenodd'
			d='M 277.209 86.517 C 277.474 86.769 277.484 87.188 277.232 87.453 L 272.931 91.971 C 272.806 92.102 272.632 92.177 272.451 92.177 C 272.27 92.177 272.096 92.102 271.972 91.971 L 270.016 89.917 C 269.764 89.652 269.775 89.233 270.04 88.981 C 270.304 88.729 270.723 88.739 270.976 89.004 L 272.451 90.554 L 276.273 86.54 C 276.525 86.275 276.944 86.264 277.209 86.517 Z'
			fill='white'
			transform='matrix(1, 0, 0, 1, 2.842170943040401e-14, 5.684341886080802e-14)'
		/>
	</svg>
);

export const InfoIcon = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='16'
		height='16'
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		aria-labelledby='infoIcon'
		{...props}
	>
		<title id='infoIcon'>Note</title>
		<path
			d='M7.99996 1.33329C4.31806 1.33329 1.33329 4.31806 1.33329 7.99996C1.33329 11.6819 4.31806 14.6666 7.99996 14.6666C11.6819 14.6666 14.6666 11.6819 14.6666 7.99996C14.6666 4.31806 11.6819 1.33329 7.99996 1.33329Z'
			stroke='#e2e2e2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M8 10.6666L8 7.99996'
			stroke='#e2e2e2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M8 5.33337L7.99333 5.33337'
			stroke='#e2e2e2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const HourGlass = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='16'
		height='16'
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			fillRule='evenodd'
			clipRule='evenodd'
			d='M12 4H13V3H3V4H4C4 6.20914 5.79086 8 8 8C10.2091 8 12 6.20914 12 4ZM11 4H5C5 5.65685 6.34315 7 8 7C9.65685 7 11 5.65685 11 4ZM8 8C10.2091 8 12 9.79086 12 12H13V13H3V12L4 12C4 9.79086 5.79086 8 8 8ZM8 9C9.65685 9 11 10.3431 11 12L5 12C5 10.3431 6.34315 9 8 9Z'
			fill='#888888'
		/>
	</svg>
);

export const ClockMin = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='16'
		height='16'
		viewBox='0 0 16 16'
		fill='none'
		{...props}
	>
		<path
			d='M7.99992 14.6667C11.6818 14.6667 14.6666 11.6819 14.6666 8.00001C14.6666 4.31811 11.6818 1.33334 7.99992 1.33334C4.31802 1.33334 1.33325 4.31811 1.33325 8.00001C1.33325 11.6819 4.31802 14.6667 7.99992 14.6667Z'
			stroke='#888888'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M7.5 3.99997V7.99997L11.5 9.99997'
			stroke='#888888'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const CloseMin = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M16.6666 3.33333L3.33331 16.6667'
			stroke='#888888'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M3.33331 3.33333L16.6666 16.6667'
			stroke='#888888'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const SeatIcon = () => (
	<svg
		width='16'
		height='24'
		viewBox='0 0 16 24'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M5.95469 14.5044L4.48283 2.443C4.38232 1.61932 3.68283 1.00023 2.85304 1.00054C1.86798 1.00091 1.10514 1.86282 1.22446 2.84062L2.64795 14.5056L5.95469 14.5044Z'
			stroke='#8000FF'
			strokeWidth='1.2296'
		/>
		<path
			d='M2.65814 14.5166H13.1263C13.9912 14.5166 14.6924 15.2178 14.6924 16.0827V16.0827C14.6924 16.9477 13.9912 17.6488 13.1263 17.6488H4.47809C3.62701 17.6488 2.91382 17.0052 2.82683 16.1585L2.65814 14.5166Z'
			stroke='#8000FF'
			strokeWidth='1.2296'
			strokeLinejoin='round'
		/>
		<path
			d='M8.32574 11.4932L15.7954 11.4932'
			stroke='#8000FF'
			strokeWidth='1.2296'
		/>
		<path
			d='M4.73303 22.5352L14.6926 22.5352'
			stroke='#8000FF'
			strokeWidth='1.2296'
		/>
		<path
			d='M9.71283 22.5352L9.71283 17.6489'
			stroke='#8000FF'
			strokeWidth='1.2296'
		/>
	</svg>
);

const ZoomIn = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='21'
		height='20'
		viewBox='0 0 21 20'
		fill='none'
	>
		<path
			d='M10.5 4.16663V15.8333M4.66667 9.99996H16.3333'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const ZoomOut = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='21'
		height='20'
		viewBox='0 0 21 20'
		fill='none'
	>
		<path
			d='M4.66667 10L16.3333 10'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
