import * as React from 'react';

export const AppIconSvg = props => {
	return (
		<svg
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M11.3333 1.33331H4.66665C3.93027 1.33331 3.33331 1.93027 3.33331 2.66665V13.3333C3.33331 14.0697 3.93027 14.6666 4.66665 14.6666H11.3333C12.0697 14.6666 12.6666 14.0697 12.6666 13.3333V2.66665C12.6666 1.93027 12.0697 1.33331 11.3333 1.33331Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M8 12H8.00667'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export const HelpIcon = props => (
	<svg
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			fillRule='evenodd'
			clipRule='evenodd'
			d='M7.99992 1.83337C4.59416 1.83337 1.83325 4.59428 1.83325 8.00004C1.83325 11.4058 4.59416 14.1667 7.99992 14.1667C11.4057 14.1667 14.1666 11.4058 14.1666 8.00004C14.1666 4.59428 11.4057 1.83337 7.99992 1.83337ZM0.833252 8.00004C0.833252 4.042 4.04188 0.833374 7.99992 0.833374C11.958 0.833374 15.1666 4.042 15.1666 8.00004C15.1666 11.9581 11.958 15.1667 7.99992 15.1667C4.04188 15.1667 0.833252 11.9581 0.833252 8.00004Z'
			fill='#666666'
			className='helpIcon-path-fill'
		/>
		<path
			d='M6 6.00294C6.15674 5.55739 6.4661 5.18168 6.8733 4.94237C7.2805 4.70305 7.75926 4.61557 8.22478 4.69542C8.69031 4.77527 9.11254 5.01729 9.41672 5.37863C9.72089 5.73996 9.88737 6.19729 9.88667 6.66961C9.88667 8.00294 7.88667 8.66961 7.88667 8.66961'
			stroke='#666666'
			strokeLinecap='round'
			strokeLinejoin='round'
			className='helpIcon-path-stroke'
		/>
		<ellipse
			cx='7.99992'
			cy='11.3333'
			rx='0.666667'
			ry='0.666667'
			fill='#666666'
		/>
	</svg>
);

export const GlobeIcon = ({ isMobile, ...props }) => (
	<svg
		viewBox='0 0 16 16'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M7.99992 14.6667C11.6818 14.6667 14.6666 11.6819 14.6666 8C14.6666 4.3181 11.6818 1.33334 7.99992 1.33334C4.31802 1.33334 1.33325 4.3181 1.33325 8C1.33325 11.6819 4.31802 14.6667 7.99992 14.6667Z'
			stroke={isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M1.33325 8L14.6666 8'
			stroke={isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M7.99992 1.33334C9.66744 3.1589 10.6151 5.52803 10.6666 8C10.6151 10.472 9.66744 12.8411 7.99992 14.6667C6.3324 12.8411 5.38475 10.472 5.33325 8C5.38475 5.52803 6.3324 3.1589 7.99992 1.33334V1.33334Z'
			stroke={isMobile ? '#444444' : '#666666'}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const HamburgerIcon = props => (
	<svg viewBox='0 0 16 16' fill='none' {...props}>
		<line
			x1='1.6'
			y1='3.4'
			x2='14.4'
			y2='3.4'
			stroke='#666666'
			strokeWidth='1.2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<line
			x1='1.6'
			y1='7.4'
			x2='14.4'
			y2='7.4'
			stroke='#666666'
			strokeWidth='1.2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<line
			x1='1.6'
			y1='11.4'
			x2='14.4'
			y2='11.4'
			stroke='#666666'
			strokeWidth='1.2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
