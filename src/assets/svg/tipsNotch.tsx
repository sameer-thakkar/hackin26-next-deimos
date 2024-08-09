import React from 'react';

export const TipsNotch = (props: React.SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='65'
			height='26'
			viewBox='0 0 65 26'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<g clip-path='url(#clip0_12093_43995)'>
				<g filter='url(#filter0_dd_12093_43995)'>
					<path
						d='M6.8747 20.5392L0 0H65L58.3027 20.4859C57.2274 23.7751 54.1592 26 50.6987 26H14.461C11.0212 26 7.9665 23.8011 6.8747 20.5392Z'
						fill='#6600CC'
					/>
				</g>
			</g>
			<defs>
				<filter
					id='filter0_dd_12093_43995'
					x='-8'
					y='-6'
					width='81'
					height='42'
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
					<feGaussianBlur stdDeviation='4' />
					<feComposite in2='hardAlpha' operator='out' />
					<feColorMatrix
						type='matrix'
						values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0'
					/>
					<feBlend
						mode='normal'
						in2='BackgroundImageFix'
						result='effect1_dropShadow_12093_43995'
					/>
					<feColorMatrix
						in='SourceAlpha'
						type='matrix'
						values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
						result='hardAlpha'
					/>
					<feOffset />
					<feGaussianBlur stdDeviation='0.5' />
					<feComposite in2='hardAlpha' operator='out' />
					<feColorMatrix
						type='matrix'
						values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0'
					/>
					<feBlend
						mode='normal'
						in2='effect1_dropShadow_12093_43995'
						result='effect2_dropShadow_12093_43995'
					/>
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='effect2_dropShadow_12093_43995'
						result='shape'
					/>
				</filter>
				<clipPath id='clip0_12093_43995'>
					<rect width='65' height='26' fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};

export function LightningIcon(props: React.SVGProps<SVGSVGElement>) {
	return (
		<svg
			width='16'
			height='16'
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<g filter='url(#filter0_d_11231_359)'>
				<path
					d='M8.66667 1.33337L2 9.33337H8L7.33333 14.6667L14 6.66671H8L8.66667 1.33337Z'
					fill={props.fill || 'white'}
				/>
			</g>
			<defs>
				<filter
					id='filter0_d_11231_359'
					x='-2'
					y='-2.66663'
					width='20'
					height='21.3334'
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
					<feOffset />
					<feGaussianBlur stdDeviation='2' />
					<feComposite in2='hardAlpha' operator='out' />
					<feColorMatrix
						type='matrix'
						values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0'
					/>
					<feBlend
						mode='normal'
						in2='BackgroundImageFix'
						result='effect1_dropShadow_11231_359'
					/>
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='effect1_dropShadow_11231_359'
						result='shape'
					/>
				</filter>
			</defs>
		</svg>
	);
}
