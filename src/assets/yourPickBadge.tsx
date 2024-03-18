import React from 'react';

const YourPickBadge = () => {
	return (
		<svg
			width='156'
			height='30'
			viewBox='0 0 156 30'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			className='your-pick-badge-svg'
		>
			<path d='M5.5 0L10.2631 8.25H0.73686L5.5 0Z' fill='#330066' />
			<path d='M150.5 0L145.737 8.25H155.263L150.5 0Z' fill='#330066' />
			<g filter='url(#filter0_d_9782_24258)'>
				<mask id='path-3-inside-1_9782_24258' fill='white'>
					<path
						fill-rule='evenodd'
						clip-rule='evenodd'
						d='M150.5 0H5.5L6.22864 4.875H6.22949L8.45713 19.227C9.06213 23.1249 12.4179 26 16.3625 26H138.716C142.476 26 145.729 23.3812 146.531 19.7076L149.772 4.875H149.772L150.5 0Z'
					/>
				</mask>
				<path
					fill-rule='evenodd'
					clip-rule='evenodd'
					d='M150.5 0H5.5L6.22864 4.875H6.22949L8.45713 19.227C9.06213 23.1249 12.4179 26 16.3625 26H138.716C142.476 26 145.729 23.3812 146.531 19.7076L149.772 4.875H149.772L150.5 0Z'
					fill='url(#paint0_linear_9782_24258)'
				/>
				<path
					d='M5.5 0V-1H4.33943L4.51099 0.147823L5.5 0ZM150.5 0L151.489 0.147786L151.661 -1H150.5V0ZM6.22864 4.875L5.23963 5.02282L5.367 5.875H6.22864V4.875ZM6.22949 4.875L7.21766 4.72162L7.08625 3.875H6.22949V4.875ZM8.45713 19.227L7.46896 19.3804L8.45713 19.227ZM146.531 19.7076L145.555 19.4942L145.555 19.4942L146.531 19.7076ZM149.772 4.875L150.749 5.08845L151.014 3.875H149.772V4.875ZM149.772 4.875L148.783 4.72721L148.611 5.875H149.772V4.875ZM5.5 1H150.5V-1H5.5V1ZM7.21766 4.72718L6.48901 -0.147823L4.51099 0.147823L5.23963 5.02282L7.21766 4.72718ZM6.22949 3.875H6.22864V5.875H6.22949V3.875ZM9.44529 19.0736L7.21766 4.72162L5.24132 5.02838L7.46896 19.3804L9.44529 19.0736ZM16.3625 25C12.911 25 9.97467 22.4843 9.44529 19.0736L7.46896 19.3804C8.14958 23.7655 11.9249 27 16.3625 27V25ZM138.716 25H16.3625V27H138.716V25ZM145.555 19.4942C144.852 22.7086 142.006 25 138.716 25V27C142.946 27 146.605 24.0539 147.508 19.9211L145.555 19.4942ZM148.795 4.66155L145.555 19.4942L147.508 19.9211L150.749 5.08845L148.795 4.66155ZM149.772 5.875H149.772V3.875H149.772V5.875ZM149.511 -0.147786L148.783 4.72721L150.761 5.02279L151.489 0.147786L149.511 -0.147786Z'
					fill='url(#paint1_linear_9782_24258)'
					mask='url(#path-3-inside-1_9782_24258)'
				/>
			</g>
			<defs>
				<filter
					id='filter0_d_9782_24258'
					x='3.5'
					y='0'
					width='149'
					height='30'
					filterUnits='userSpaceOnUse'
					color-interpolation-filters='sRGB'
				>
					<feFlood flood-opacity='0' result='BackgroundImageFix' />
					<feColorMatrix
						in='SourceAlpha'
						type='matrix'
						values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
						result='hardAlpha'
					/>
					<feOffset dy='2' />
					<feGaussianBlur stdDeviation='1' />
					<feComposite in2='hardAlpha' operator='out' />
					<feColorMatrix
						type='matrix'
						values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.13 0'
					/>
					<feBlend
						mode='normal'
						in2='BackgroundImageFix'
						result='effect1_dropShadow_9782_24258'
					/>
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='effect1_dropShadow_9782_24258'
						result='shape'
					/>
				</filter>
				<linearGradient
					id='paint0_linear_9782_24258'
					x1='1.78205'
					y1='4.08572'
					x2='140.08'
					y2='59.6478'
					gradientUnits='userSpaceOnUse'
				>
					<stop stop-color='#8B00CC' />
					<stop offset='0.246002' stop-color='#BD00FF' />
					<stop offset='0.513389' stop-color='#DB00FF' />
					<stop offset='0.751898' stop-color='#B401F6' />
					<stop offset='1' stop-color='#580066' />
				</linearGradient>
				<linearGradient
					id='paint1_linear_9782_24258'
					x1='78'
					y1='0'
					x2='78'
					y2='26'
					gradientUnits='userSpaceOnUse'
				>
					<stop stop-color='#8000FF' stop-opacity='0' />
					<stop offset='1' stop-color='#B366FF' />
				</linearGradient>
			</defs>
		</svg>
	);
};

export default YourPickBadge;
