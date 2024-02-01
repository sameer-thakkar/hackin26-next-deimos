import { useRef } from 'react';

import ReviewStory from 'Components/common/reviewStory';

import { ChevronLeftSvg } from 'Assets/svg/desktop/chevronLeft';
import { ChevronRightSvg } from 'Assets/svg/desktop/chevronRight';
import { CloseSvg } from 'Assets/svg/desktop/close';

import { useReviewStory } from 'Hooks/useReviewStory';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import type { TProps } from './interface';
import {
	CloseButton,
	NextButton,
	PrevButton,
	StoryCarouselContainer,
} from './style';

const StoryCarouselDesktop = ({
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
	});

	const showPrev = () => {
		movePrev();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'left',
		});
	};

	const showNext = () => {
		moveNext();
		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_STORY.SCROLLED,
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'right',
		});
	};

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

	return (
		<StoryCarouselContainer>
			<PrevButton
				className='button'
				onClick={showPrev}
				isHidden={currentStoryIndex === 0}
				aria-hidden={currentStoryIndex === 0 ? 'true' : 'false'}
				aria-label='Previous'
			>
				<ChevronLeftSvg />
			</PrevButton>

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
			/>

			<NextButton
				className='button'
				onClick={showNext}
				isHidden={currentStoryIndex === reviewMedias.length - 1}
				aria-hidden={
					currentStoryIndex === reviewMedias.length - 1
						? 'true'
						: 'false'
				}
				aria-label='Next'
			>
				<ChevronRightSvg />
			</NextButton>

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
				<CloseSvg width={20} height={20} fill={colors.WHITE} />
			</CloseButton>
		</StoryCarouselContainer>
	);
};

export default StoryCarouselDesktop;
