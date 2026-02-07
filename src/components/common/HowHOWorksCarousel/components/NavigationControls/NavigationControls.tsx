import React from 'react';

import { Box, Button, Text } from '@headout/eevee';
import ChevronLeft from '@headout/onix/web/ui/chevron/stroke/ChevronLeft';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import { navigationControlsStyles } from './styles';

const ICON_OVERRIDE_STYLES = {
	icon: {
		width: '20px',
		height: '20px',
	},
	container: {
		marginBottom: '0',
	},
};

const ICON_OVERRIDE_STYLES_MOBILE = {
	icon: {
		width: '16px',
		height: '16px',
	},
	container: {
		marginBottom: '0',
	},
};

export type TNavigationControlsProps = {
	currentIndex: number;
	totalSlides: number;
	onPrevClick: () => void;
	onNextClick: () => void;
	isMobile?: boolean;
};

const NavigationControls: React.FC<TNavigationControlsProps> = ({
	currentIndex,
	totalSlides,
	onPrevClick,
	onNextClick,
	isMobile = false,
}) => {
	const styles = navigationControlsStyles({ isMobile });
	const iconSize = isMobile ? 16 : 20;
	const iconOverrideStyles = isMobile
		? ICON_OVERRIDE_STYLES_MOBILE
		: ICON_OVERRIDE_STYLES;

	return (
		<Box className={styles.root}>
			<Button
				as='button'
				className={styles.navButton}
				icon={
					<ChevronLeft
						width={iconSize}
						height={iconSize}
						color='#FFFFFF'
					/>
				}
				iconPosition='leading'
				onClick={onPrevClick}
				aria-label='Previous slide'
				size='small'
				variant='tertiary'
				btnType='transparent'
				overrideStyles={iconOverrideStyles}
			/>
			<Text className={styles.pageIndicator} align='center'>
				{currentIndex + 1}/{totalSlides}
			</Text>
			<Button
				as='button'
				className={styles.navButton}
				icon={
					<ChevronRight
						width={iconSize}
						height={iconSize}
						color='#FFFFFF'
					/>
				}
				iconPosition='leading'
				onClick={onNextClick}
				aria-label='Next slide'
				size='small'
				variant='tertiary'
				btnType='transparent'
				overrideStyles={iconOverrideStyles}
			/>
		</Box>
	);
};

export default NavigationControls;
