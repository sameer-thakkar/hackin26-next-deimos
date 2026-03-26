import { useCallback, useMemo, useRef } from 'react';

import { Box } from '@headout/eevee';
import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';
import { NavigationButtons } from '@headout/espeon/components/common/NavigationButtons';
import {
	EReviewsSectionVariants,
	ReviewCard,
	ReviewCardSkeleton,
} from '@headout/espeon/components/ReviewsSection';
import { cx } from '@headout/pixie/css';

import GlobalReviewsBlob from 'Assets/svg/globalReviewsBlob';
import GlobalReviewSwiperGradient from 'Assets/svg/globalReviewSwiperGradient';

import { useAutoPlayingLottieAnimation } from 'Hooks/useAutoPlayingLottieAnimation';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';

import { GLOBAL_REVIEWS_SKELETON_COUNT, HEART_URL } from 'Constants/constants';

import Conditional from '../conditional';
import RenderOneOf from '../renderOneOf';
import { TrackScrollIntoView } from '../trackInViewWrapper';

import GlobalReviewHeading from './components/GlobalReviewHeading';
import { useGlobalReviews } from './hooks/useGlobalReviews';
import { useGradientScroll } from './hooks/useGradientScroll';
import {
	globalReviewSectionStyles,
	navArrowButtonOverrideStyles,
	navContainerOverrideStyles,
	swiperWrapperOverride,
} from './styles';
import type { TGlobalReviewSectionProps } from './types';
import { getHeadingParts } from './utils';

const GlobalReviewSection = ({
	onScrollIntoView,
	isMobile = false,
}: TGlobalReviewSectionProps) => {
	const { lang, reviews, reviewsWithMedia, isLoadingReviews, reviewStrings } =
		useGlobalReviews();

	const styles = globalReviewSectionStyles();

	const platformStyles = useMemo(
		() =>
			globalReviewSectionStyles({
				platform: isMobile ? 'mobile' : 'desktop',
			}),
		[isMobile],
	);

	const headingParts = useMemo(
		() => getHeadingParts(isMobile ? 'love' : 'Millions'),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isMobile, lang],
	);

	const slider = useRef<TSwiperRefActions>(null);
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const {
		swiperContainerRef,
		gradientElementRef,
		rightGradientElementRef,
		lastCardRef,
	} = useGradientScroll({
		isMobile,
		reviewCount: reviews.length,
		isLoading: isLoadingReviews,
	});

	useAutoPlayingLottieAnimation({
		ref: lottieContainerRef,
		animationProperties: { loop: true, path: HEART_URL },
	});

	const prevHandler = useCallback(() => {
		slider.current?.prevSlide();
	}, []);

	const nextHandler = useCallback(() => {
		slider.current?.nextSlide();
	}, []);

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<Box
				as='section'
				className={cx(
					styles.container,
					'core-section-header-container',
				)}
			>
				<Box
					className={
						isMobile
							? styles.reviewsGridMobile
							: styles.reviewsGridDesktop
					}
				>
					<Conditional if={!isMobile}>
						<Box
							ref={gradientElementRef as any}
							className={styles.leftGradient}
						>
							<GlobalReviewSwiperGradient />
						</Box>
						<Box
							ref={rightGradientElementRef as any}
							className={styles.rightGradient}
						/>
					</Conditional>
					<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
						<GlobalReviewHeading
							isMobile={isMobile}
							headingParts={headingParts}
							lottieContainerRef={lottieContainerRef}
						/>
						<Box className={styles.leftCol}>
							<GlobalReviewHeading
								isMobile={isMobile}
								headingParts={headingParts}
								lottieContainerRef={lottieContainerRef}
							/>
							<NavigationButtons
								disableLeftArrow={
									isLoadingReviews || !showLeftArrow
								}
								disableRightArrow={
									isLoadingReviews || !showRightArrow
								}
								prevSlide={prevHandler}
								nextSlide={nextHandler}
								overrideStyles={{
									container: navContainerOverrideStyles,
									arrowButton: navArrowButtonOverrideStyles,
								}}
							/>
						</Box>
					</RenderOneOf>

					<Box className={styles.reviewsSection}>
						<RenderOneOf
							positionalConditions={[
								isLoadingReviews,
								!isLoadingReviews,
							]}
						>
							<Box className={styles.skeletonContainer}>
								{Array.from({
									length: GLOBAL_REVIEWS_SKELETON_COUNT,
								}).map((_, index) => (
									<Box
										key={index}
										className={styles.reviewCardWrapper}
									>
										<Box
											className={
												platformStyles.reviewCardWrapper
											}
										>
											<ReviewCardSkeleton
												variant='dark'
												isMobile={isMobile}
											/>
										</Box>
									</Box>
								))}
							</Box>
							<Box
								className={styles.swiperContainer}
								ref={
									isMobile
										? undefined
										: (swiperContainerRef as any)
								}
							>
								<Swiper
									slideWidth='282px'
									swiperRef={slider}
									slidesToScrollBy={1}
									onSlideChanged={
										!isMobile ? onSlideChanged : undefined
									}
									slideFocusable={false}
									ariaLabel='Customer reviews'
									hasRoundedCorners={false}
									wrapperOverrideStyles={
										swiperWrapperOverride
									}
								>
									{reviews.map((reviewData, index) => (
										<Box
											key={reviewData.id}
											className={styles.reviewCardWrapper}
										>
											<Box
												key={reviewData.id}
												className={
													platformStyles.reviewCardWrapper
												}
												ref={
													index === reviews.length - 1
														? (lastCardRef as any)
														: undefined
												}
											>
												<ReviewCard
													{...reviewData}
													lang={lang as any}
													strings={reviewStrings}
													variant={
														EReviewsSectionVariants.Dark
													}
													isMobile={isMobile}
													ranking={index + 1}
													allReviewsWithMedia={
														reviewsWithMedia
													}
												/>
											</Box>
										</Box>
									))}
								</Swiper>
							</Box>
						</RenderOneOf>
					</Box>
				</Box>

				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<Box className={styles.gradientBackground} />
					<Box className={styles.blobContainer}>
						<GlobalReviewsBlob className={styles.blobSvg} />
					</Box>
				</RenderOneOf>
			</Box>
		</TrackScrollIntoView>
	);
};

export default GlobalReviewSection;
