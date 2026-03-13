import { useCallback } from 'react';

import { Box, Button } from '@headout/eevee';

import { Chevron } from 'Assets/commonSvgs';

import { floatingActionButtonRecipe } from './styles';
import type { TFloatingActionButtonProps } from './types';

export const FloatingActionButton = ({
	targetSectionRef,
	onTrackCTA,
	isVisible,
	buttonText,
	size = 'medium',
	scrollTopOffset = 160,
	scrollDelay = 0,
	onScrollComplete,
}: TFloatingActionButtonProps) => {
	const isMobile = size === 'small';

	const styles = floatingActionButtonRecipe({
		isVisible,
		isMobile,
	});

	const scrollToSection = useCallback(() => {
		if (targetSectionRef.current) {
			const elementPosition =
				targetSectionRef.current.getBoundingClientRect().top +
				(isMobile ? 0 : window.scrollY);
			const offsetPosition = isMobile
				? elementPosition + window.pageYOffset - scrollTopOffset
				: elementPosition - scrollTopOffset;

			const executeScroll = () => {
				window.scrollTo({
					top: isMobile
						? offsetPosition - scrollTopOffset
						: offsetPosition,
					behavior: 'smooth',
				});
				onScrollComplete?.();
			};

			if (scrollDelay > 0) {
				setTimeout(executeScroll, scrollDelay);
			} else {
				executeScroll();
			}
		}
	}, [
		targetSectionRef,
		scrollTopOffset,
		scrollDelay,
		onScrollComplete,
		isMobile,
	]);

	const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		onTrackCTA();
		scrollToSection();
	};

	return (
		<Box className={styles.container}>
			<Button
				as='button'
				variant='primary'
				size={size}
				btnType='black'
				state='default'
				icon={
					<Chevron
						orientation='up'
						strokeColor='white'
						height='16'
						width='16'
					/>
				}
				iconPosition='trailing'
				onClick={handleClick}
				primaryText={buttonText}
				className={styles.button}
			/>
		</Box>
	);
};
