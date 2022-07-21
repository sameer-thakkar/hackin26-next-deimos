export const TickSvg = props => (
	<svg viewBox='0 0 17 13' fill='none' {...props}>
		<path
			d='M16 1L5.6875 11.8333L1 6.90909'
			stroke='#8000ff'
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const InfoIcon = props => (
	<svg
		width='16'
		height='16'
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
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

export const PointFinger = props => (
	<svg
		width='14'
		height='14'
		viewBox='0 0 14 14'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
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

export const HourGlass = props => (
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

export const ClockMin = props => (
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

export const CloseMin = props => (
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

export const CrossedFingers = props => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='24'
		height='24'
		viewBox='0 0 128 128'
		transform='rotate(360)'
		{...props}
	>
		<radialGradient
			id='IconifyId-182206e2508-c24dc5-532'
			cx='62.596'
			cy='83.067'
			r='35.101'
			gradientTransform='matrix(.9722 .2342 -.3166 1.3142 28.036 -40.758)'
			gradientUnits='userSpaceOnUse'
		>
			<stop offset='0' stopColor='#FFB300'></stop>
			<stop offset='0.689' stopColor='#FFCA28'></stop>
			<stop offset='1' stopColor='#FFB300'></stop>
		</radialGradient>
		<path
			fill='url(#IconifyId-182206e2508-c24dc5-532)'
			d='M63.78 122.64c-25.12 0-37.33-12.86-37.33-39.31V61.05c0-.8.06-1.29.12-1.59.73.42 2.08 1.58 3.11 2.48 3.42 2.96 8.09 7 13.48 7h29.69c.48 0 1.2-.01 2.09-.03 1.45-.03 3.37-.07 5.51-.07 16.66 0 17.85 2.49 17.93 2.77.28.97.65 1.96 1.04 3 1.11 2.95 2.36 6.28 2.36 11.13 0 13.78-4.93 36.9-38 36.9z'
		></path>
		<path
			fill='#EDA600'
			d='M27.95 62.43c.26.22.51.44.75.64 3.59 3.11 8.52 7.37 14.46 7.37h29.69c.49 0 1.21-.01 2.12-.03 1.42-.03 3.36-.07 5.49-.07 13.01 0 15.99 1.53 16.57 1.96.28.93.63 1.86 1 2.84 1.06 2.83 2.27 6.03 2.27 10.6 0 7-1.34 16.92-7.7 24.44-6.15 7.27-15.84 10.96-28.8 10.96-13.08 0-22.64-3.65-28.42-10.86-4.92-6.14-7.41-15.2-7.41-26.94V62.43m-1.76-4.62c-.81 0-1.26.9-1.26 3.24v22.28c0 22.44 8.58 40.81 38.83 40.81s39.5-19.25 39.5-38.4c0-6.91-2.47-11.05-3.46-14.54-.95-3.34-11.58-3.86-19.37-3.86-3.45 0-6.35.1-7.6.1H43.16c-7.67.01-14.28-9.63-16.95-9.63z'
		></path>
		<radialGradient
			id='IconifyId-182206e2508-c24dc5-533'
			cx='1697.9'
			cy='-795.66'
			r='22.669'
			gradientTransform='matrix(-.808 -.266 -.6312 1.9172 959.46 1992.5)'
			gradientUnits='userSpaceOnUse'
		>
			<stop offset='0' stopColor='#FFCA28'></stop>
			<stop offset='0.5' stopColor='#FFB300'></stop>
		</radialGradient>
		<path
			fill='url(#IconifyId-182206e2508-c24dc5-533)'
			d='M71.37 80.08c-.88 0-1.76-.14-2.61-.42-4.36-1.44-6.75-6.16-5.31-10.52l19.11-58.05a8.316 8.316 0 0110.52-5.31c4.36 1.44 6.75 6.16 5.31 10.52l-19.1 58.05a8.332 8.332 0 01-7.92 5.73z'
		></path>
		<path
			fill='#EDA600'
			d='M90.48 6.86c.72 0 1.44.12 2.14.35 1.73.57 3.14 1.78 3.96 3.41s.96 3.48.39 5.21L77.86 73.88a6.824 6.824 0 01-6.49 4.7c-.72 0-1.44-.12-2.14-.35-1.73-.57-3.14-1.78-3.96-3.41s-.96-3.48-.39-5.21l19.11-58.05c.93-2.81 3.53-4.7 6.49-4.7m0-3c-4.13 0-7.98 2.62-9.34 6.76L62.03 68.67c-1.7 5.16 1.11 10.72 6.26 12.41 1.02.34 2.06.5 3.08.5 4.13 0 7.98-2.62 9.34-6.76l19.11-58.05c1.7-5.16-1.11-10.72-6.26-12.41-1.02-.34-2.06-.5-3.08-.5z'
		></path>
		<radialGradient
			id='IconifyId-182206e2508-c24dc5-534'
			cx='-137.01'
			cy='-38.954'
			r='21.561'
			gradientTransform='matrix(.0108 1.05 -.6645 .0104 30.069 194.26)'
			gradientUnits='userSpaceOnUse'
		>
			<stop offset='0.599' stopColor='#FFCA28'></stop>
			<stop offset='1' stopColor='#FFB300'></stop>
		</radialGradient>
		<path
			fill='url(#IconifyId-182206e2508-c24dc5-534)'
			d='M54.73 79.11c-4.72 0-8.56-3.84-8.56-8.56V52.1c0-4.72 3.84-8.56 8.56-8.56s8.56 3.84 8.56 8.56v18.45c0 4.72-3.84 8.56-8.56 8.56z'
		></path>
		<path
			fill='#EDA600'
			d='M54.73 45.05c3.89 0 7.06 3.17 7.06 7.06v18.45c0 3.89-3.17 7.06-7.06 7.06s-7.06-3.17-7.06-7.06V52.1c0-3.89 3.17-7.05 7.06-7.05m0-3c-5.55 0-10.06 4.5-10.06 10.06v18.45c0 5.55 4.5 10.06 10.06 10.06 5.55 0 10.06-4.5 10.06-10.06V52.1c0-5.55-4.5-10.05-10.06-10.05z'
		></path>
		<radialGradient
			id='IconifyId-182206e2508-c24dc5-535'
			cx='-140.77'
			cy='-33.31'
			r='18.218'
			gradientTransform='matrix(-.00188 1.0497 -.6804 -.0018 11.585 203.66)'
			gradientUnits='userSpaceOnUse'
		>
			<stop offset='0.599' stopColor='#FFCA28'></stop>
			<stop offset='1' stopColor='#FFB300'></stop>
		</radialGradient>
		<path
			fill='url(#IconifyId-182206e2508-c24dc5-535)'
			d='M34.71 80.28c-4.68 0-8.49-3.81-8.49-8.49V57.71c0-4.68 3.81-8.49 8.49-8.49s8.49 3.81 8.49 8.49v14.08c0 4.68-3.81 8.49-8.49 8.49z'
		></path>
		<path
			fill='#EDA600'
			d='M34.71 50.72c3.85 0 6.99 3.14 6.99 6.99v14.08c0 3.85-3.14 6.99-6.99 6.99s-6.99-3.14-6.99-6.99V57.71c0-3.85 3.13-6.99 6.99-6.99m0-3c-5.52 0-9.99 4.47-9.99 9.99v14.08c0 5.52 4.47 9.99 9.99 9.99s9.99-4.47 9.99-9.99V57.71c0-5.52-4.48-9.99-9.99-9.99z'
		></path>
		<defs>
			<path
				id='IconifyId-182206e2508-c24dc5-536'
				d='M91.99 77.98c-6.22 1.86-10.31.81-10.31.81L61.31 16.91c-1.7-5.16 1.11-10.72 6.26-12.41 5.16-1.7 10.72 1.11 12.41 6.26l20.37 61.88c.89 2.69-1.42 5.24-1.42 5.24L97.7 74.4c.02.01-2.48 2.62-5.71 3.58z'
			></path>
		</defs>
		<clipPath id='IconifyId-182206e2508-c24dc5-537'>
			<use href='#IconifyId-182206e2508-c24dc5-536'></use>
		</clipPath>
		<g clipPath='url(#IconifyId-182206e2508-c24dc5-537)'>
			<radialGradient
				id='IconifyId-182206e2508-c24dc5-538'
				cx='-752.81'
				cy='-1177.3'
				r='88.77'
				gradientTransform='matrix(.659 2.0141 -.1346 .0426 404.49 1568.2)'
				gradientUnits='userSpaceOnUse'
			>
				<stop offset='0' stopColor='#FFCA28'></stop>
				<stop offset='0.112' stopColor='#FFC41E'></stop>
				<stop offset='0.369' stopColor='#FFBB0D'></stop>
				<stop offset='0.65' stopColor='#FFB503'></stop>
				<stop offset='1' stopColor='#FFB300'></stop>
			</radialGradient>
			<path
				fill='url(#IconifyId-182206e2508-c24dc5-538)'
				d='M91.02 84.05c-3.61 0-6.79-2.3-7.91-5.73L62.73 16.44c-.7-2.11-.53-4.37.48-6.36 1-1.99 2.72-3.46 4.83-4.16a8.316 8.316 0 0110.52 5.31l20.37 61.88c.7 2.11.53 4.37-.48 6.36-1 1.99-2.72 3.46-4.83 4.16-.84.28-1.72.42-2.6.42z'
			></path>
			<path
				fill='#EDA600'
				d='M70.65 7c2.96 0 5.56 1.89 6.49 4.7l20.37 61.88a6.84 6.84 0 01-4.35 8.63c-.7.23-1.42.35-2.14.35-2.96 0-5.56-1.89-6.49-4.7L64.16 15.98a6.84 6.84 0 014.35-8.63c.7-.23 1.42-.35 2.14-.35m0-3c-1.02 0-2.06.16-3.08.5-5.16 1.7-7.96 7.26-6.26 12.41l20.37 61.88c1.36 4.14 5.21 6.76 9.34 6.76 1.02 0 2.06-.16 3.08-.5 5.16-1.7 7.96-7.26 6.26-12.41L79.99 10.76A9.856 9.856 0 0070.65 4z'
			></path>
		</g>
		<path
			fill='#EDA600'
			d='M87.89 89.9c-3.71-1.09-7.79-1.48-11.37.26-3.7 1.8-5.57 5.42-7.06 9.06-.73 1.79 2.17 2.56 2.89.8 1.23-3 2.8-6.05 5.96-7.35 2.85-1.18 5.91-.72 8.78.13 1.86.54 2.65-2.35.8-2.9z'
		></path>
		<defs>
			<path
				id='IconifyId-182206e2508-c24dc5-539'
				d='M54.83 70.24c-7.26 0-8.46 7.56-6.72 11.88 1.73 4.32 6.89 7.33 11.49 6.91 16.48-1.51 20.62.94 22.77 5.4 2.96 6.16 6.51 6.47 10.12 6.07 5.28-.58 6.98-9.89 7.2-18.93.26-10.22-20.14-13.7-20.14-13.7s-21.25 2.37-24.72 2.37z'
			></path>
		</defs>
		<clipPath id='IconifyId-182206e2508-c24dc5-540'>
			<use href='#IconifyId-182206e2508-c24dc5-539'></use>
		</clipPath>
		<g clipPath='url(#IconifyId-182206e2508-c24dc5-540)'>
			<radialGradient
				id='IconifyId-182206e2508-c24dc5-541'
				cx='69.661'
				cy='65.901'
				r='47.633'
				gradientUnits='userSpaceOnUse'
			>
				<stop offset='0.356' stopColor='#FFCA28'></stop>
				<stop offset='0.505' stopColor='#FFB300'></stop>
			</radialGradient>
			<path
				fill='url(#IconifyId-182206e2508-c24dc5-541)'
				d='M93.38 103.44c-2.97-.05-6.94-4.02-9.66-9.66-2.32-4.82-6.69-6.7-15.61-6.7-2.5 0-5.32.15-8.65.45-.24.02-.49.03-.73.03-3.82 0-7.88-2.64-9.23-6.01-.84-2.09-.91-5.35.58-7.55 1.02-1.5 2.62-2.27 4.75-2.27 3.34 0 22.08-2.07 24.63-2.36 6.85 1.63 23.91 7.24 24.62 14.6.76 7.99-.25 13.58-3.01 16.62-1.73 1.91-4.15 2.83-7.39 2.83l-.3.02z'
			></path>
			<path
				fill='#EDA600'
				d='M79.36 70.91c1.55.39 6.59 1.73 11.66 3.89 7.07 3.02 11.29 6.42 11.57 9.33.72 7.55-.16 12.75-2.63 15.47-1.43 1.58-3.49 2.34-6.28 2.34h-.27c-2.03-.04-5.7-3.34-8.33-8.81-2.58-5.36-7.49-7.54-16.96-7.54-2.54 0-5.42.15-8.79.46-.19.02-.39.03-.6.03-3.25 0-6.7-2.23-7.84-5.07-.67-1.68-.75-4.4.43-6.15.73-1.08 1.88-1.61 3.51-1.61 3.34-.01 20.73-1.92 24.53-2.34m.19-3.04s-21.25 2.38-24.72 2.38c-7.26 0-8.46 7.56-6.72 11.88 1.63 4.05 6.26 6.95 10.62 6.95.29 0 .58-.01.87-.04 3.31-.3 6.12-.45 8.51-.45 9.55 0 12.54 2.28 14.25 5.85 2.96 6.16 7.36 10.45 10.98 10.51h.32c12.05 0 12.76-12.1 11.9-21.1-.96-10.18-26.01-15.98-26.01-15.98z'
			></path>
		</g>
	</svg>
);
