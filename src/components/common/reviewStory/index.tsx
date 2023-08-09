import { forwardRef } from 'react';

import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import useWindowSize from 'Hooks/useWindowSize';
import dayjs from 'Utils/dayjsUtil';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import type { TProps } from './interface';
import {
	OverlayContainer,
	RatingContainer,
	ReadMoreBtn,
	ReviewCaptionContainer,
	ReviewContent,
	ReviewerDetails,
	ReviewerNameRatingContainer,
	ReviewerNameTimeContainer,
	StoryContainer,
	StoryTimerBar,
	StoryTimerContainer,
	StoryTimerIndicator,
} from './style';

const ReviewStory = forwardRef<HTMLDivElement, TProps>(
	(
		{
			storyIndex,
			reviewMedias,
			content,
			rating,
			customerName,
			reviewerImgUrl = '',
			reviewTime,
			readMore,
			showMoreBtn,
			toggleContent,
			children,
			isActive = true,
			reviewIndex = 0,
			onHold,
			onHoldLeave,
		},
		ref,
	) => {
		const currentStory = reviewMedias[storyIndex].url;
		const getReviewTime = dayjs(reviewTime).format('MMM, YYYY');

		const getCapitalizedFirstName = capitalizeFirstLetter(
			getFirstName(customerName),
		);

		const { height } = useWindowSize();

		return (
			<StoryContainer
				key={`review-story-${reviewIndex}-${storyIndex}`}
				ref={ref}
				isActive={isActive}
				className='review-story'
				data-index={reviewIndex}
				mobileHeight={height}
			>
				<Image
					className='img'
					useImg
					width={438}
					height={700}
					layout='fill'
					src={currentStory}
					alt='review-image'
					onContextMenu={e => e.preventDefault()}
					onMouseDown={() => isActive && onHold?.()}
					onTouchStart={() => isActive && onHold?.()}
					onMouseUp={() => isActive && onHoldLeave?.()}
					onTouchEnd={() => isActive && onHoldLeave?.()}
				/>

				<OverlayContainer
					isActive={!readMore || !isActive}
					onClick={() => !readMore && toggleContent()}
				/>

				<ReviewCaptionContainer readMore={readMore} isActive={isActive}>
					<ReviewerDetails isActive={isActive}>
						<Image
							className='reviewer-image'
							width={isActive ? 48 : 32}
							height={isActive ? 48 : 32}
							src={reviewerImgUrl}
							alt={customerName}
						/>

						<Conditional if={isActive}>
							<ReviewerNameRatingContainer>
								<ReviewerNameTimeContainer>
									<LSpan className='reviewer-name'>
										{getCapitalizedFirstName}
									</LSpan>

									<LSpan className='review-time'>
										{getReviewTime}
									</LSpan>
								</ReviewerNameTimeContainer>

								<RatingContainer>
									<Rating
										value={rating}
										fillColor={COLORS.TEXT.HEADOUT_CANDY_1}
									/>
								</RatingContainer>
							</ReviewerNameRatingContainer>
						</Conditional>
					</ReviewerDetails>

					<Conditional if={isActive}>
						<ReviewContent
							readMore={readMore}
							className='review-content'
						>
							{content}
						</ReviewContent>
					</Conditional>

					<Conditional if={showMoreBtn && isActive}>
						<ReadMoreBtn
							className='read-more'
							onClick={toggleContent}
						>
							{readMore
								? `${(strings as any).READ_MORE} +`
								: `${(strings as any).SEE_LESS} -`}
						</ReadMoreBtn>
					</Conditional>
				</ReviewCaptionContainer>
				<Conditional if={isActive}>
					<StoryTimerContainer>
						{reviewMedias.map((_, index) => (
							<StoryTimerBar
								isViewed={storyIndex > index}
								active={storyIndex === index}
								key={index}
								className='story-timer-container'
							>
								<Conditional if={storyIndex === index}>
									<StoryTimerIndicator
										className='story-timer-indicator'
										data-index={index}
									/>
								</Conditional>
							</StoryTimerBar>
						))}
					</StoryTimerContainer>
				</Conditional>
				<Conditional if={isActive}>{children}</Conditional>
			</StoryContainer>
		);
	},
);

export default ReviewStory;
