import { forwardRef } from 'react';
import { useSelector } from 'react-redux';

import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';

import useWindowSize from 'Hooks/useWindowSize';
import dayjs from 'Utils/dayjsUtil';
import { getCountryFlagUrl } from 'Utils/imageUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { TProps } from './interface';
import {
	OverlayContainer,
	RatingContainer,
	ReadMoreBtn,
	ReviewCaptionContainer,
	ReviewContent,
	ReviewerCountryFlag,
	ReviewerCountryTimeContainer,
	ReviewerDetails,
	ReviewerImage,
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
			customerCountryCode,
			customerCountryName,
		},
		ref,
	) => {
		const currentStory = reviewMedias[storyIndex].url;
		const getReviewTime = dayjs(reviewTime).format('MMM, YYYY');

		const getCapitalizedFirstName = capitalizeFirstLetter(
			getFirstName(customerName),
		);

		const { height } = useWindowSize();
		const currentPage = useSelector(state => getCurrentPage(state));
		const hideCountryFlag =
			currentPage === PAGE_TYPE.EXPERIENCE ||
			currentPage === PAGE_TYPE.REVIEW;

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
					density={2.1}
					layout='fill'
					src={currentStory}
					alt='review-image'
					onContextMenu={e => e.preventDefault()}
					onMouseDown={() => isActive && onHold?.()}
					onTouchStart={() => isActive && onHold?.()}
					onMouseUp={() => isActive && onHoldLeave?.()}
					onTouchEnd={() => isActive && onHoldLeave?.()}
					enhance
				/>

				<OverlayContainer
					isActive={!readMore || !isActive}
					onClick={() => !readMore && toggleContent()}
				/>

				<ReviewCaptionContainer readMore={readMore} isActive={isActive}>
					<ReviewerDetails isActive={isActive}>
						<ReviewerImage>
							<Image
								width={isActive ? 48 : 32}
								height={isActive ? 48 : 32}
								src={reviewerImgUrl}
								alt={customerName}
								enhance
								density={2.1}
							/>
							<Conditional
								if={!hideCountryFlag && customerCountryCode}
							>
								<ReviewerCountryFlag>
									<Image
										src={getCountryFlagUrl(
											customerCountryCode!,
										)}
										alt={
											customerCountryCode ??
											'country flag'
										}
										height={14}
										width={14}
										className='country-flag'
										density={2.1}
									/>
								</ReviewerCountryFlag>
							</Conditional>
						</ReviewerImage>

						<Conditional if={isActive}>
							<>
								<LSpan className='reviewer-name'>
									{getCapitalizedFirstName}
								</LSpan>

								<ReviewerCountryTimeContainer>
									<Conditional
										if={
											!hideCountryFlag &&
											customerCountryName
										}
									>
										<LSpan className='review-country-name'>
											{customerCountryName}
										</LSpan>
									</Conditional>
									<LSpan className='review-time'>
										{getReviewTime}
									</LSpan>
								</ReviewerCountryTimeContainer>

								<RatingContainer>
									<Rating
										value={rating}
										fillColor={COLORS.TEXT.HEADOUT_CANDY_1}
									/>
								</RatingContainer>
							</>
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

ReviewStory.displayName = 'ReviewStory';

export default ReviewStory;
