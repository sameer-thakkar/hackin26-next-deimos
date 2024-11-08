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

export const SeatmapTickSvg = ({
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
			fill-rule='evenodd'
			clip-rule='evenodd'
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

export const PointFinger = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width='14'
		height='14'
		viewBox='0 0 14 14'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
		aria-hidden='true'
		{...props}
	>
		<path d='M0.5 13.91H13.5V0.91H0.5V13.91Z' fill='url(#pattern0)' />
		<defs>
			<pattern
				id='pattern0'
				patternContentUnits='objectBoundingBox'
				width='1'
				height='1'
			>
				<use xlinkHref='#pointFinger' transform='scale(0.015625)' />
			</pattern>
			<image
				id='pointFinger'
				width='64'
				height='64'
				xlinkHref='data:image/png;base64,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'
			/>
		</defs>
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

export const SeatIcon = () => (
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
			stroke-width='1.2296'
		/>
		<path
			d='M2.65814 14.5166H13.1263C13.9912 14.5166 14.6924 15.2178 14.6924 16.0827V16.0827C14.6924 16.9477 13.9912 17.6488 13.1263 17.6488H4.47809C3.62701 17.6488 2.91382 17.0052 2.82683 16.1585L2.65814 14.5166Z'
			stroke='#8000FF'
			stroke-width='1.2296'
			strokeLinejoin='round'
		/>
		<path
			d='M8.32574 11.4932L15.7954 11.4932'
			stroke='#8000FF'
			stroke-width='1.2296'
		/>
		<path
			d='M4.73303 22.5352L14.6926 22.5352'
			stroke='#8000FF'
			stroke-width='1.2296'
		/>
		<path
			d='M9.71283 22.5352L9.71283 17.6489'
			stroke='#8000FF'
			stroke-width='1.2296'
		/>
	</svg>
);

export const DoubleQuotesIcon = (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='24'
		height='22'
		viewBox='0 0 24 22'
		fill='none'
	>
		<path
			d='M14.9999 10.9993L21 10.9993C20.9745 6.8253 19.623 4.21499 16.8674 3.0222C16.1009 2.69061 15.7379 1.77127 16.0544 0.969786C16.3709 0.165162 17.2484 -0.208862 18.0134 0.118016C20.7435 1.29981 24 4.16628 24 11.1124L24 20.4285C24 21.2959 23.3295 22 22.5 22L14.9999 22C14.1704 22 13.4999 21.296 13.4999 20.4285L13.4999 12.5708C13.4999 11.7033 14.1704 10.9993 14.9999 10.9993Z'
			fill='#FBD6B4'
		/>
		<path
			d='M1.49991 10.9993L7.49997 10.9993C7.47447 6.8253 6.12296 4.21499 3.36743 3.0222C2.60092 2.69061 2.23792 1.77127 2.55442 0.969786C2.87093 0.165162 3.74843 -0.208862 4.51344 0.118016C7.24347 1.29981 10.5 4.16785 10.5 11.1124L10.5 20.4285C10.5 21.2959 9.8295 22 8.99999 22L1.49991 22C0.670406 22 -0.000100278 21.296 -0.00010035 20.4285L-0.000101001 12.5708C-0.000101073 11.7033 0.670405 10.9993 1.49991 10.9993Z'
			fill='#FBD6B4'
		/>
	</svg>
);

export const RightArrowChevron = ({
	color = '#FF007A',
	width = '12',
	height = '12',
	...props
}) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={width}
		height={height}
		viewBox='0 0 12 12'
		fill='none'
		{...props}
	>
		<path
			d='M3.50049 10.9995L8.50049 5.99951L3.50049 0.999512'
			stroke={color}
			stroke-width='1.84615'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const ZoomIn = () => (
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

export const ZoomOut = () => (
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

export const ResetZoom = () => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='21'
		height='20'
		viewBox='0 0 21 20'
		fill='none'
	>
		<g clip-path='url(#clip0_6882_11671)'>
			<path
				d='M19.6667 3.33331V8.33331H14.6667'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M17.575 12.5C17.0333 14.0332 16.008 15.3489 14.6535 16.2487C13.299 17.1485 11.6887 17.5838 10.0654 17.4888C8.44199 17.3938 6.89346 16.7738 5.65313 15.7222C4.4128 14.6706 3.54785 13.2443 3.18864 11.6584C2.82942 10.0724 2.9954 8.41263 3.66155 6.92919C4.32771 5.44576 5.45795 4.21902 6.88196 3.43384C8.30598 2.64865 9.94661 2.34755 11.5566 2.57592C13.1667 2.80429 14.6588 3.54975 15.8083 4.69997L19.6667 8.3333'
				stroke='#444444'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</g>
		<defs>
			<clipPath id='clip0_6882_11671'>
				<rect
					width='20'
					height='20'
					fill='white'
					transform='translate(0.5)'
				/>
			</clipPath>
		</defs>
	</svg>
);
