import { useRef } from 'react';

import Conditional from 'Components/common/conditional';
import ReviewStory from 'Components/common/reviewStory';
import type { TProps } from 'Components/desktop/storyCarousel/interface';
import { NextButton, PrevButton } from 'Components/desktop/storyCarousel/style';

import { CloseSvg } from 'Assets/svg/desktop/close';

import { useReviewStory } from 'Hooks/useReviewStory';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { CloseButton, PrevScreen, StoryCarouselContainer } from './style';

const StoryCarouselMobile = ({
	storyIndex,
	reviewMedias,
	content,
	rating,
	customerName,
	reviewerImgUrl,
	reviewTime,
	hideCarousel,
	customerCountryCode,
	customerCountryName,
}: TProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);

	const {
		currentStoryIndex,
		moveNext,
		movePrev,
		readMore,
		showMoreBtn,
		showFullReviewContent,
		hideFullReviewContent,
		onHold,
		onHoldLeave,
	} = useReviewStory({
		storyIndex,
		reviewMedias,
		hideCarousel,
		onEnd: hideCarousel,
		storyRef: ref,
		fullscreenProps: { containerRef },
	});

	const toggleReviewContent = () => {
		(readMore ? showFullReviewContent : hideFullReviewContent)();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.READ_MORE,
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]: reviewMedias?.length
				? true
				: false,
		});
	};

	const showNext = () => {
		if (currentStoryIndex === reviewMedias.length - 1) hideCarousel?.();
		else moveNext();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'right',
		});
	};

	const showPrev = () => {
		movePrev();

		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'left',
		});
	};

	return (
		<StoryCarouselContainer ref={containerRef}>
			<Conditional if={!readMore}>
				<PrevScreen
					className='button'
					onClick={hideFullReviewContent}
					aria-label='Previous'
				/>
			</Conditional>

			<Conditional if={readMore}>
				<PrevButton
					className='button'
					onClick={showPrev}
					isHidden={currentStoryIndex === 0}
					aria-hidden={currentStoryIndex === 0 ? 'true' : 'false'}
					aria-label='Previous'
				/>
			</Conditional>

			<ReviewStory
				storyIndex={currentStoryIndex}
				reviewerImgUrl={reviewerImgUrl}
				content={content}
				reviewMedias={reviewMedias}
				customerName={customerName}
				reviewTime={reviewTime}
				rating={rating}
				readMore={readMore}
				showMoreBtn={showMoreBtn}
				toggleContent={toggleReviewContent}
				ref={ref}
				onHold={onHold}
				onHoldLeave={onHoldLeave}
				customerCountryCode={customerCountryCode}
				customerCountryName={customerCountryName}
			>
				<CloseButton
					onClick={() => {
						hideCarousel?.();
						trackEvent({
							eventName: ANALYTICS_EVENTS.REVIEW_STORY.CLOSED,
							[ANALYTICS_PROPERTIES.RATING]: rating,
						});
					}}
					aria-label='Close'
				>
					<CloseSvg width={16} height={16} fill='#fff' />
				</CloseButton>
			</ReviewStory>

			<Conditional if={readMore}>
				<NextButton
					className='button'
					onClick={showNext}
					aria-label='Next'
				/>
			</Conditional>
		</StoryCarouselContainer>
	);
};

export default StoryCarouselMobile;
