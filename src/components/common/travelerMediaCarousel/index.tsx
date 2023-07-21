import { useRef } from 'react';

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

const TravelerMediaStoryCarousel = ({
	mediaIndex,
	reviewIndex,
	reviews,
	hideCarousel,
	updateReviewIndexTo,
	updateMediaIndexTo,
	isDesktop = false,
}: TProps) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const {
		currentStoryIndex,
		moveNext,
		movePrev,
		readMore,
		showMoreBtn,
		toggleContent,
		setCurrentStoryIndex,
		setReadMore,
		isFullscreen,
	} = useReviewStory({
		storyIndex: mediaIndex,
		reviewIndex,
		reviewMedias: reviews[reviewIndex].reviewMedias,
		onEnd: fullscreenExited => {
			if (fullscreenExited || reviewIndex === reviews.length - 1)
				return hideCarousel?.();
			updateReviewIndexTo?.(reviewIndex + 1);
			setCurrentStoryIndex(0);
			updateMediaIndexTo?.(0);
		},
		fullscreenProps: !isDesktop ? { containerRef } : undefined,
	});

	const showPrev = () => {
		if (currentStoryIndex === 0) {
			if (reviewIndex !== 0) {
				const newReviewIndex = reviewIndex - 1;
				updateReviewIndexTo?.(newReviewIndex);
				const newStoryIndex =
					reviews[reviewIndex - 1].reviewMedias.length - 1;
				setCurrentStoryIndex(newStoryIndex);
				updateMediaIndexTo?.(newStoryIndex);
			}
		} else movePrev();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'left',
		});
	};

	const showNext = () => {
		if (
			currentStoryIndex ===
			reviews[reviewIndex].reviewMedias.length - 1
		) {
			if (reviewIndex === reviews.length - 1) return hideCarousel?.();
			updateReviewIndexTo?.(reviewIndex + 1);
			updateMediaIndexTo?.(0);
			setCurrentStoryIndex(0);
		} else moveNext();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'right',
		});
	};

	const toggleReviewContent = () => {
		toggleContent();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.READ_MORE,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
			[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]:
				!!reviews[reviewIndex].reviewMedias.length,
		});
	};

	const closeStory = () => {
		hideCarousel?.();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.CLOSED,
			[ANALYTICS_PROPERTIES.RATING]: reviews[reviewIndex].rating,
		});
	};

	const carouselOffset =
		reviews.length % 2 === 1
			? Math.floor(reviews.length / 2)
			: isFullscreen
			? 0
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
					onClick={() => setReadMore(true)}
				/>
			</Conditional>

			<Conditional if={isDesktop || readMore}>
				<PrevButton
					className='button'
					onClick={showPrev}
					isHidden={reviewIndex === 0 && currentStoryIndex === 0}
				>
					<Conditional if={isDesktop}>
						<ChevronLeftSvg />
					</Conditional>
				</PrevButton>
			</Conditional>

			<MasterCarousel
				reviewIndex={reviewIndex}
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
							reviewTime,
							rating,
						},
						index,
					) => {
						const isActive = index === reviewIndex;
						return (
							<ReviewStory
								key={`rs-${index}-${currentStoryIndex}`}
								storyIndex={isActive ? currentStoryIndex : 0}
								reviewerImgUrl={
									reviewerImgUrl ?? getRandomImage(index)
								}
								content={
									useTranslatedContent
										? translatedContent
										: content
								}
								reviewMedias={reviewMedias}
								customerName={nonCustomerName}
								reviewTime={reviewTime}
								rating={rating}
								readMore={readMore}
								showMoreBtn={showMoreBtn}
								toggleContent={toggleReviewContent}
								isActive={isActive}
								reviewIndex={index}
							/>
						);
					},
				)}
			</MasterCarousel>

			<Conditional if={isDesktop || readMore}>
				<NextButton
					className='button'
					onClick={showNext}
					isHidden={
						reviewIndex === reviews.length - 1 &&
						currentStoryIndex ===
							reviews[reviewIndex].reviewMedias.length - 1
					}
				>
					<Conditional if={isDesktop}>
						<ChevronRightSvg />
					</Conditional>
				</NextButton>
			</Conditional>

			<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
				<CloseButton onClick={closeStory} className='button'>
					<CloseSvg width={20} height={20} fill={colors.WHITE} />
				</CloseButton>

				<MobileCloseButton onClick={closeStory} className='button'>
					<CloseSvg width={16} height={16} fill={colors.WHITE} />
				</MobileCloseButton>
			</RenderOneOf>
		</StoryCarouselContainer>
	);
};

export default TravelerMediaStoryCarousel;
