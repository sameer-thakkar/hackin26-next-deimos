import React from 'react';

import { css, cx } from '@headout/pixie/css';

const baseStyles = css({
	position: 'absolute',
	top: '0',
	left: '0',
	width: '100%',
	height: '100%',
	zIndex: '0',
});

const mobileStyles = css({
	borderTopLeftRadius: 'radius.16',
	borderTopRightRadius: 'radius.16',
	borderBottomLeftRadius: '0',
	borderBottomRightRadius: '0',
});

type TContentBackgroundProps = {
	isMobile?: boolean;
	className?: string;
};

const ContentBackground: React.FC<TContentBackgroundProps> = ({
	isMobile = false,
	className,
}) => {
	return (
		<svg
			className={cx(baseStyles, isMobile && mobileStyles, className)}
			viewBox='0 0 616 361'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			preserveAspectRatio='xMidYMid slice'
		>
			<rect
				y='0.791992'
				width='616'
				height='359.929'
				rx='7.59259'
				fill='#001D1C'
			/>
			<mask
				id='mask0_content_bg'
				style={{ maskType: 'alpha' }}
				maskUnits='userSpaceOnUse'
				x='0'
				y='0'
				width='616'
				height='361'
			>
				<rect width='616' height='360.72' rx='3.7963' fill='#890343' />
			</mask>
			<g mask='url(#mask0_content_bg)'>
				<g filter='url(#filter0_content_bg)'>
					<ellipse
						cx='52.9543'
						cy='86.2346'
						rx='37.9218'
						ry='214.451'
						transform='rotate(-16.7311 52.9543 86.2346)'
						fill='#0F5753'
					/>
				</g>
				<g filter='url(#filter1_content_bg)'>
					<ellipse
						cx='158.75'
						cy='86.3993'
						rx='47.0362'
						ry='214.451'
						transform='rotate(-14.2945 158.75 86.3993)'
						fill='#0F5753'
					/>
				</g>
				<g filter='url(#filter2_content_bg)'>
					<ellipse
						cx='232.582'
						cy='23.8314'
						rx='39.201'
						ry='214.451'
						transform='rotate(-14.2945 232.582 23.8314)'
						fill='#0F5753'
					/>
				</g>
				<g filter='url(#filter3_content_bg)'>
					<ellipse
						cx='354.692'
						cy='-10.756'
						rx='39.201'
						ry='214.451'
						transform='rotate(-14.2945 354.692 -10.756)'
						fill='#0F5753'
					/>
				</g>
				<g filter='url(#filter4_content_bg)'>
					<ellipse
						cx='522.382'
						cy='-103.092'
						rx='26.1938'
						ry='214.451'
						transform='rotate(9.3217 522.382 -103.092)'
						fill='#0F5753'
					/>
				</g>
				<g filter='url(#filter5_content_bg)'>
					<ellipse
						cx='283.499'
						cy='-9.96541'
						rx='337.899'
						ry='96.9223'
						transform='rotate(8.71812 283.499 -9.96541)'
						fill='#0F5753'
					/>
				</g>
			</g>
			<defs>
				<filter
					id='filter0_content_bg'
					x='-134.989'
					y='-235.739'
					width='375.887'
					height='643.948'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='58.1534'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
				<filter
					id='filter1_content_bg'
					x='-27.4235'
					y='-238.048'
					width='372.346'
					height='648.896'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='58.1534'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
				<filter
					id='filter2_content_bg'
					x='51.1034'
					y='-300.516'
					width='362.956'
					height='648.695'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='58.1534'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
				<filter
					id='filter3_content_bg'
					x='173.215'
					y='-335.103'
					width='362.955'
					height='648.695'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='58.1534'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
				<filter
					id='filter4_content_bg'
					x='362.775'
					y='-431.061'
					width='319.214'
					height='655.938'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='58.1534'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
				<filter
					id='filter5_content_bg'
					x='-225.285'
					y='-293.08'
					width='1017.57'
					height='566.23'
					filterUnits='userSpaceOnUse'
					colorInterpolationFilters='sRGB'
				>
					<feFlood floodOpacity='0' result='BackgroundImageFix' />
					<feBlend
						mode='normal'
						in='SourceGraphic'
						in2='BackgroundImageFix'
						result='shape'
					/>
					<feGaussianBlur
						stdDeviation='87.2301'
						result='effect1_foregroundBlur_content_bg'
					/>
				</filter>
			</defs>
		</svg>
	);
};

export default ContentBackground;
