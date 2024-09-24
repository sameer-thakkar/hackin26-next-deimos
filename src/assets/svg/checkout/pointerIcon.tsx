import colors from 'Static/typography/colors';

export const PointerUp = (props: React.ComponentProps<'svg'>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='10'
		height='10'
		viewBox='0 0 10 10'
		fill='none'
		{...props}
	>
		<path
			d='M5 8.75L5 1.25'
			stroke={colors.PURPS_DARK}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M1.25 5L5 1.25L8.75 5'
			stroke={colors.PURPS_DARK}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const PointerDown = (props: React.ComponentProps<'svg'>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='9'
		height='10'
		viewBox='0 0 9 10'
		fill='none'
		{...props}
	>
		<path
			d='M4.5 1.25V8.75'
			stroke={colors.PURPS_DARK}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M8.25 5L4.5 8.75L0.75 5'
			stroke={colors.PURPS_DARK}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
