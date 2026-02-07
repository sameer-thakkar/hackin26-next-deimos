import React from 'react';

import { Box, Text } from '@headout/eevee';

import type { THowItWorksSlide } from '../../types';

import { contentSlideStyles } from './styles';

export type TContentSlideProps = {
	slide: THowItWorksSlide;
	isMobile?: boolean;
};

const ContentSlide: React.FC<TContentSlideProps> = ({
	slide,
	isMobile = false,
}) => {
	const styles = contentSlideStyles({ isMobile });

	return (
		<Box className={styles.root}>
			<Box className={styles.textContainer}>
				<Text as='h3' className={styles.title}>
					{slide.title}
				</Text>
				<Text as='p' className={styles.description}>
					{slide.description}
				</Text>
			</Box>
		</Box>
	);
};

export default ContentSlide;
