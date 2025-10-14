import React from 'react';

import { Box } from '@headout/eevee';

interface IOctagonImageProps {
	url: string;
	width: number;
	height: number;
	borderWidth?: number;
	shadowColor?: string;
}

export const OctagonImage = (props: IOctagonImageProps) => {
	const { url, width, height, borderWidth = 4 } = props;

	const octagonClipPath = `polygon(
		30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%
	)`;

	return (
		<Box
			width={width}
			height={height}
			position='relative'
			display='inline-block'
			filter='drop-shadow(0px 2.51px 6.7px rgba(17, 17, 17, 0.1)) drop-shadow(0px 0.42px 3.35px rgba(17, 17, 17, 0.05))'
		>
			<Box
				position='absolute'
				top={0}
				left={0}
				width='100%'
				height='100%'
				backgroundColor='white'
				clipPath={octagonClipPath}
				zIndex={2}
			/>
			{/* Using img instead of Next.js Image due to clipPath CSS property not being supported */}
			<img
				src={url}
				alt=''
				style={{
					position: 'absolute',
					top: borderWidth,
					left: borderWidth,
					width: width - borderWidth * 2,
					height: height - borderWidth * 2,
					objectFit: 'cover',
					clipPath: octagonClipPath,
					zIndex: 3,
				}}
			/>
		</Box>
	);
};
