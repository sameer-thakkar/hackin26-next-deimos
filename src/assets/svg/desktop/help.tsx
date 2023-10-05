import * as React from 'react';

export const HelpSvg = (props: any) => {
	return (
		<svg width={16} height={16} viewBox='0 0 16 16' fill='none' {...props}>
			<g clipPath='url(#clipHelp)'>
				<path
					d='M7.99998 14.6667C11.6819 14.6667 14.6666 11.6819 14.6666 8.00004C14.6666 4.31814 11.6819 1.33337 7.99998 1.33337C4.31808 1.33337 1.33331 4.31814 1.33331 8.00004C1.33331 11.6819 4.31808 14.6667 7.99998 14.6667Z'
					stroke='#24A1B2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M6 6.00294C6.15674 5.55739 6.4661 5.18168 6.8733 4.94237C7.2805 4.70305 7.75926 4.61557 8.22478 4.69542C8.69031 4.77527 9.11254 5.01729 9.41672 5.37863C9.72089 5.73996 9.88737 6.19729 9.88667 6.66961C9.88667 8.00294 7.88667 8.66961 7.88667 8.66961'
					stroke='#24A1B2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<ellipse
					cx={7.99998}
					cy={11.3333}
					rx={0.666667}
					ry={0.666667}
					fill='#24A1B2'
				/>
			</g>
			<defs>
				<clipPath id='clipHelp'>
					<rect width={16} height={16} fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};
