import React, { useCallback, useRef, useState } from 'react';

import { Box } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import { Swiper } from '@headout/espeon/components/common/CustomSwiper';
import { cx } from '@headout/pixie/css';

import ContentBackground from './components/ContentBackground';
import ContentSlide from './components/ContentSlide';
import MediaSlide from './components/MediaSlide';
import NavigationControls from './components/NavigationControls';
import TitleSection from './components/TitleSection';
import { DEFAULT_SLIDES } from './constants';
import { HowHOWorksCarouselStyles } from './styles';
import type { THowHOWorksCarouselProps } from './types';

// Animation duration for slide transitions (in ms)
const SLIDE_ANIMATION_DURATION = 500;

const HowHOWorksCarousel: React.FC<THowHOWorksCarouselProps> = ({
	slides = DEFAULT_SLIDES,
	autoPlayTimeMs = 5000,
	loop = true,
	showNavigation = true,
	heading = 'How Headout makes choosing experiences effortless',
	subtext,
	className,
	onSlideChange,
	isMobile = false,
}) => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const swiperRef = useRef<TSwiperRefActions>(null);
	const isAnimatingRef = useRef(false);
	const styles = HowHOWorksCarouselStyles({ isMobile });

	const handlePrevClick = useCallback(() => {
		// Ignore clicks while animation is in progress
		if (isAnimatingRef.current) return;

		isAnimatingRef.current = true;

		setCurrentIndex(prevIndex => {
			const newIndex = (prevIndex - 1 + slides.length) % slides.length;
			onSlideChange?.(newIndex);
			return newIndex;
		});

		swiperRef.current?.prevSlide();

		// Reset animation flag after animation completes
		setTimeout(() => {
			isAnimatingRef.current = false;
		}, SLIDE_ANIMATION_DURATION);
	}, [slides.length, onSlideChange]);

	const handleNextClick = useCallback(() => {
		// Ignore clicks while animation is in progress
		if (isAnimatingRef.current) return;

		isAnimatingRef.current = true;

		setCurrentIndex(prevIndex => {
			const newIndex = (prevIndex + 1) % slides.length;
			onSlideChange?.(newIndex);
			return newIndex;
		});

		swiperRef.current?.nextSlide();

		// Reset animation flag after animation completes
		setTimeout(() => {
			isAnimatingRef.current = false;
		}, SLIDE_ANIMATION_DURATION);
	}, [slides.length, onSlideChange]);

	return (
		<Box className={cx(styles.container, className)}>
			<TitleSection
				heading={heading}
				subtext={subtext}
				isMobile={isMobile}
			/>

			<Box className={styles.bannerContainer}>
				{/* Inset border overlay */}
				<Box className={styles.borderOverlay} />

				{/* Left side: Content area with fixed background */}
				<Box className={styles.contentSwiperWrapper}>
					<ContentBackground isMobile={isMobile} />

					<Box className={styles.contentSwiperInner}>
						<Swiper
							swiperRef={swiperRef}
							autoPlay={false}
							autoPlayTimeMs={autoPlayTimeMs}
							nextPrevControls='hide'
							loop={loop}
							hasRoundedCorners={false}
							slideThrottleTimer={0}
							slideOverrideStyles={{ height: '100%' }}
							/** not working as expected on swiping when loop is true, will fix later in Swiper component */
							wrapperOverrideStyles={{
								overflow: 'hidden',
								touchAction: 'none',
							}}
						>
							{slides.map(slide => (
								<ContentSlide
									key={slide.id}
									slide={slide}
									isMobile={isMobile}
								/>
							))}
						</Swiper>
					</Box>

					{showNavigation && (
						<NavigationControls
							currentIndex={currentIndex}
							totalSlides={slides.length}
							onPrevClick={handlePrevClick}
							onNextClick={handleNextClick}
							isMobile={isMobile}
						/>
					)}
				</Box>

				{/* Right side: Image frame with fade transitions */}
				<Box className={styles.imageFrame}>
					{slides.map((slide, index) => (
						<MediaSlide
							key={slide.id}
							slide={slide}
							isActive={currentIndex === index}
						/>
					))}
				</Box>
			</Box>
		</Box>
	);
};

export default HowHOWorksCarousel;
