import { useCallback, useEffect, useRef } from 'react';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import ReviewStory from 'Components/common/reviewStory';
import {
	CloseButton,
	NextButton,
	PrevButton,
} from 'Components/desktop/storyCarousel/style';
import { PrevScreen } from 'Components/mobile/storyCarousel/style';

import { ChevronLeftSvg } from 'Assets/svg/desktop/chevronLeft';
import { ChevronRightSvg } from 'Assets/svg/desktop/chevronRight';
import { CloseSvg } from 'Assets/svg/desktop/close';

import { useReviewStory } from 'Hooks/useReviewStory';
import { trackEvent } from 'Utils/analytics';
import { getRandomImage } from 'Utils/reviewUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import type { TProps } from './interface';
import {
	MasterCarousel,
	MobileCloseButton,
	StoryCarouselContainer,
} from './style';

const MultiSlideStoryCarousel = ({
	mediaIndex = 0,
	reviewIndex = 0,
	reviews,
	hideCarousel,
	onUpdateReviewIndex,
	onUpdateMediaIndex,
	isDesktop = false,
	skipFullscreen = false,
}: TProps) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const {
		currentStoryIndex,
		currentReviewIndex,
		moveNext,
		movePrev,
		readMore,
		showMoreBtn,
		showFullReviewContent,
		hideFullReviewContent,
		setCurrentStoryIndex,
		setCurrentReviewIndex,
		isFullscreen,
		onHold,
		onHoldLeave,
	} = useReviewStory({
		storyIndex: mediaIndex,
		reviewIndex,
		reviewMedias: reviews[reviewIndex].reviewMedias,
		hideCarousel,
		onEnd: fullscreenExited => {
			if (fullscreenExited || currentReviewIndex === reviews.length - 1)
				return hideCarousel?.();
			setCurrentStoryIndex(0);
			onUpdateMediaIndex?.(0);
			setCurrentReviewIndex(currentReviewIndex + 1);
			onUpdateReviewIndex?.(currentReviewIndex + 1);
		},
		fullscreenProps: !isDesktop ? { containerRef } : undefined,
		skipFullscreen,
	});

	const showPrev = useCallback(() => {
		if (currentStoryIndex === 0) {
			if (currentReviewIndex !== 0) {
				const newReviewIndex = currentReviewIndex - 1;
				setCurrentReviewIndex(newReviewIndex);
				onUpdateReviewIndex?.(newReviewIndex);
				const newStoryIndex =
					reviews[newReviewIndex].reviewMedias.length - 1;
				setCurrentStoryIndex(newStoryIndex);
				onUpdateMediaIndex?.(newStoryIndex);
			}
		} else movePrev();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[currentReviewIndex].rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'left',
		});
	}, [currentStoryIndex, currentReviewIndex]);

	const showNext = useCallback(() => {
		if (
			currentStoryIndex ===
			reviews[currentReviewIndex].reviewMedias.length - 1
		) {
			if (currentReviewIndex === reviews.length - 1)
				return hideCarousel?.();
			onUpdateMediaIndex?.(0);
			setCurrentStoryIndex(0);
			const newReviewIndex = currentReviewIndex + 1;
			onUpdateReviewIndex?.(newReviewIndex);
			setCurrentReviewIndex(newReviewIndex);
		} else moveNext();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[currentReviewIndex].rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'right',
		});
	}, [currentStoryIndex, currentReviewIndex]);

	const toggleReviewContent = () => {
		(readMore ? showFullReviewContent : hideFullReviewContent)();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.READ_MORE,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
			[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]:
				!!reviews[reviewIndex].reviewMedias.length,
		});
	};

	const closeStory = useCallback(() => {
		hideCarousel?.();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.CLOSED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
		});
	}, []);

	useEffect(() => {
		if (!isDesktop) return;
		const callback = ({ key }: Pick<KeyboardEvent, 'key'>) => {
			if (key === 'ArrowRight') showNext();
			else if (key === 'ArrowLeft') showPrev();
			else if (key === 'Escape') closeStory();
		};
		document.addEventListener('keydown', callback);
		return () => {
			document.removeEventListener('keydown', callback);
		};
	}, [showNext, showPrev, closeStory, isDesktop]);

	const carouselOffset = isFullscreen
		? 0
		: reviews.length % 2 === 1
		? Math.floor(reviews.length / 2)
		: (reviews.length - 1) / 2;

	return (
		<StoryCarouselContainer
			ref={containerRef}
			onClick={e => {
				if (e.target === containerRef.current) closeStory();
			}}
		>
			<Conditional if={!isDesktop && !readMore}>
				<PrevScreen
					className='button'
					onClick={hideFullReviewContent}
				/>
			</Conditional>

			<Conditional if={isDesktop || readMore}>
				<PrevButton
					className='button'
					onClick={showPrev}
					isHidden={
						currentReviewIndex === 0 && currentStoryIndex === 0
					}
					aria-label='Previous'
					aria-hidden={
						currentReviewIndex === 0 && currentStoryIndex === 0
							? 'true'
							: 'false'
					}
				>
					<Conditional if={isDesktop}>
						<ChevronLeftSvg />
					</Conditional>
				</PrevButton>
			</Conditional>

			<MasterCarousel
				reviewIndex={currentReviewIndex}
				moveBy={carouselOffset}
				onClick={e => {
					if (e.currentTarget === e.target) hideCarousel?.();
				}}
			>
				{reviews.map(
					(
						{
							reviewerImgUrl,
							content,
							useTranslatedContent,
							translatedContent,
							reviewMedias,
							nonCustomerName,
							nonCustomerCountryCode,
							nonCustomerCountryName,
							reviewTime,
							rating,
						},
						index,
					) => {
						const isActive = index === currentReviewIndex;
						return (
							<ReviewStory
								key={`ms-rs-${index}`}
								storyIndex={isActive ? currentStoryIndex : 0}
								reviewerImgUrl={
									reviewerImgUrl ??
									getRandomImage(nonCustomerName)
								}
								content={
									useTranslatedContent
										? translatedContent
										: content
								}
								reviewMedias={reviewMedias}
								customerName={nonCustomerName}
								customerCountryName={nonCustomerCountryName}
								customerCountryCode={nonCustomerCountryCode}
								reviewTime={reviewTime}
								rating={rating}
								readMore={readMore}
								showMoreBtn={showMoreBtn}
								toggleContent={toggleReviewContent}
								isActive={isActive}
								reviewIndex={index}
								onHold={onHold}
								onHoldLeave={onHoldLeave}
							/>
						);
					},
				)}
			</MasterCarousel>

			<Conditional if={isDesktop || readMore}>
				<NextButton
					className='button'
					onClick={showNext}
					aria-label='Next'
					isHidden={
						currentReviewIndex === reviews.length - 1 &&
						currentStoryIndex ===
							reviews[currentReviewIndex].reviewMedias.length - 1
					}
					aria-hidden={
						currentReviewIndex === reviews.length - 1 &&
						currentStoryIndex ===
							reviews[currentReviewIndex].reviewMedias.length - 1
							? 'true'
							: 'false'
					}
				>
					<Conditional if={isDesktop}>
						<ChevronRightSvg />
					</Conditional>
				</NextButton>
			</Conditional>

			<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
				<CloseButton onClick={closeStory} aria-label='Close'>
					<CloseSvg width={20} height={20} fill={colors.WHITE} />
				</CloseButton>

				<MobileCloseButton onClick={closeStory} aria-label='Close'>
					<CloseSvg width={16} height={16} fill={colors.WHITE} />
				</MobileCloseButton>
			</RenderOneOf>
		</StoryCarouselContainer>
	);
};

export default MultiSlideStoryCarousel;
