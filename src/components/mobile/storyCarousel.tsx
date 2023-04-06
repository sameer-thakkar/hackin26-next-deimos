import { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';
import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';

import { CloseSvg } from 'Assets/svg/desktop/close';

import { trackEvent } from 'Utils/analytics';
import dayjs from 'Utils/dayjsUtil';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StoryCarouselContainer = styled.div`
	display: flex;
	align-items: center;
	position: relative;

	.prevScreen {
		position: fixed;
		top: 6rem;
		bottom: 0;
		width: 100%;
		z-index: 100;
	}

	.prevButton,
	.nextButton {
		position: fixed;
		top: 6rem;
		bottom: 0;
		width: 45.5%;
		overflow: hidden;
		z-index: 100;
	}

	.prevButton {
		left: 0;
	}

	.nextButton {
		right: 0;
	}
`;

const ImageContainer = styled.div`
	width: 100vw;
	height: 100vh;
	color: ${colors.WHITE};
	position: relative;

	img {
		width: 100vw;
		height: 100vh;
	}
`;

const ReviewCaptionContainer = styled.div<{ readMore?: boolean }>`
	width: 100%;
	background: linear-gradient(
		180deg,
		rgba(0, 0, 0, 0) 0%,
		rgba(0, 0, 0, 0.8) 100%
	);
	position: absolute;
	bottom: 0;
	z-index: 200;
	padding: ${({ readMore }) => (!readMore ? '0 2.4rem 2.4rem' : '2.4rem')};
`;

const ReviewerNameRatingContainer = styled.div`
	width: 100%;

	.reviewer-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.review-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.WHITE};
	}
`;
const ReviewerNameTimeContainer = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
`;

const RatingContainer = styled.div`
	margin-top: 0.2rem;
`;

const ReviewerDetails = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 1.6rem;

	.reviewer-image {
		width: 4.8rem;
		height: 4.8rem;
		border-radius: 50%;
		margin-right: 0.8rem;
	}
`;

const ReviewContent = styled.div<{ readMore?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	display: -webkit-box;
	-webkit-line-clamp: ${({ readMore }) => (readMore ? 4 : null)};
	-webkit-box-orient: vertical;
	overflow: hidden;
	overflow: ${({ readMore }) => (!readMore ? 'scroll' : 'hidden')};
	max-height: ${({ readMore }) => !readMore && '60vh'};
	padding-right: ${({ readMore }) => !readMore && '0.8rem'};
	color: ${colors.GREY.F8};

	.read-more {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}
`;

const ReadMoreBtn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	margin-top: 1.6rem;
`;

const OverlayContainer = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.6);
`;

const StoryTimerContainer = styled.div`
	position: absolute;
	top: 2.4rem;
	padding: 0 2.4rem;
	display: flex;
	width: 100%;
`;

const StoryTimerBar = styled.div<{ active?: boolean; isViewed?: boolean }>`
	width: 100%;
	height: 0.3rem;
	border-radius: 0.3rem;
	background: ${colors.GREY.C4};
	background: ${({ active }) => active && colors.GREY.C4};
	background: ${({ isViewed }) => isViewed && colors.WHITE};
	position: relative;
	margin-right: 0.5rem;

	&:last-child {
		margin-right: 0;
	}
`;

const timerIndicator = keyframes`
	from {
		width: 0;
	}

	to {
		width: 100%;
	}
`;

const StoryTimerIndicator = styled.div`
	height: 100%;
	width: 0;
	border-radius: 0.3rem;
	background: ${colors.WHITE};
	position: absolute;
	top: 0;
	left: 0;
	animation: ${timerIndicator} 10s linear;
`;

const CloseButton = styled.button`
	background: rgba(255, 255, 255, 0.3);
	border-radius: 0.4rem;
	position: absolute;
	top: 2.4rem;
	right: 2.4rem;
	padding: 0.6rem;
	margin-top: 1.6rem;
`;

const StoryCarouselMobile = ({
	storyIndex,
	reviewMedias,
	content,
	rating,
	customerName,
	imageURL,
	reviewTime,
	setShowStoryCarousel,
}: any) => {
	const [currentStoryIndex, setCurrentStoryIndex] = useState(storyIndex || 0);
	const [timerInterval, setTimerInterval] = useState(null);
	const [elapsedTime, setElapsedTime] = useState(0);
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const reviewContentRef = useRef(null);

	const currentStory = reviewMedias[currentStoryIndex].url;
	const getReviewTime = () => dayjs(reviewTime).format('MMM, YYYY');

	const getCapitalizedFirstName = () => {
		return capitalizeFirstLetter(getFirstName(customerName));
	};

	const clearAndSetNewInterval = () => {
		// @ts-expect-error TS(2769): No overload matches this call.
		clearInterval(timerInterval);

		setTimerInterval(
			// @ts-expect-error TS(2345): Argument of type 'Timer' is not assignable to para... Remove this comment to see the full error message
			setInterval(() => {
				setElapsedTime(10000);
			}, 10000),
		);

		setElapsedTime(0);
	};

	useEffect(() => {
		if (readMore) {
			const interval = setInterval(() => {
				setElapsedTime(10000);
			}, 10000);

			// @ts-expect-error TS(2345): Argument of type 'Timer' is not assignable to para... Remove this comment to see the full error message
			setTimerInterval(interval);

			return () => clearInterval(interval);
		} else {
			// @ts-expect-error TS(2769): No overload matches this call.
			return clearInterval(timerInterval);
		}
	}, [readMore]);

	useEffect(() => {
		if (elapsedTime >= 10000) {
			clearAndSetNewInterval();

			setCurrentStoryIndex((prevIndex: any) => {
				return (prevIndex + 1) % reviewMedias.length;
			});
		}
	}, [elapsedTime]);

	useEffect(() => {
		if (
			(reviewContentRef.current as any)?.scrollHeight >
			(reviewContentRef.current as any)?.offsetHeight
		) {
			setShowMoreBtn(true);
		}
	}, [content]);

	useEffect(() => {
		if (
			currentStoryIndex === reviewMedias.length - 1 &&
			elapsedTime === 10000
		) {
			setShowStoryCarousel(false);
			setCurrentStoryIndex(0);
		}
	}, [currentStoryIndex, elapsedTime]);

	const toggleContent = () => {
		setReadMore(!readMore);

		trackEvent({
			eventName: 'Read More Clicked',
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]: reviewMedias?.length
				? true
				: false,
		});
	};

	const handleNextButtonClick = () => {
		setCurrentStoryIndex((prevIndex: any) => {
			return (prevIndex + 1) % reviewMedias.length;
		});
		setElapsedTime(0);
		setReadMore(true);

		trackEvent({
			eventName: 'Reviews Media Scrolled',
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'right',
		});
	};

	const handlePrevButtonClick = () => {
		setCurrentStoryIndex((prevIndex: any) => {
			return (prevIndex + reviewMedias.length - 1) % reviewMedias.length;
		});
		setElapsedTime(0);
		setReadMore(true);

		trackEvent({
			eventName: 'Reviews Media Scrolled',
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.CHEVRON_SCROLLED]: 'left',
		});
	};

	return (
		<StoryCarouselContainer>
			<Conditional if={!readMore}>
				<button
					className='prevScreen'
					onClick={() => setReadMore(true)}
				></button>
			</Conditional>

			<Conditional if={readMore}>
				<button
					className='prevButton'
					onClick={handlePrevButtonClick}
					style={{
						visibility: `${
							currentStoryIndex === 0 ? 'hidden' : 'visible'
						}`,
					}}
				></button>
			</Conditional>

			<ImageContainer>
				<Image
					useImg
					width={438}
					height={700}
					layout='fill'
					src={currentStory}
					alt='review-image'
				/>

				<Conditional if={!readMore}>
					<OverlayContainer />
				</Conditional>

				<ReviewCaptionContainer readMore={readMore}>
					<ReviewerDetails>
						<Image
							className='reviewer-image'
							width={48}
							height={48}
							src={imageURL}
							alt={customerName}
						/>

						<ReviewerNameRatingContainer>
							<ReviewerNameTimeContainer>
								<LSpan className='reviewer-name'>
									{getCapitalizedFirstName()}
								</LSpan>

								<LSpan className='review-time'>
									{getReviewTime()}
								</LSpan>
							</ReviewerNameTimeContainer>

							<RatingContainer>
								<Rating
									value={rating}
									fillColor={colors.CANDY_PINK}
								/>
							</RatingContainer>
						</ReviewerNameRatingContainer>
					</ReviewerDetails>

					<ReviewContent ref={reviewContentRef} readMore={readMore}>
						{content}
					</ReviewContent>

					<Conditional if={showMoreBtn}>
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
				<StoryTimerContainer>
					{reviewMedias.map((_: any, index: any) => (
						<StoryTimerBar
							isViewed={currentStoryIndex > index}
							active={currentStoryIndex === index}
							key={index}
						>
							<Conditional if={currentStoryIndex === index}>
								<StoryTimerIndicator />
							</Conditional>
						</StoryTimerBar>
					))}
				</StoryTimerContainer>

				<CloseButton
					onClick={() => {
						setShowStoryCarousel(false);
						trackEvent({
							eventName: 'Story Mode Closed',
							[ANALYTICS_PROPERTIES.RATING]: rating,
						});
					}}
				>
					<CloseSvg width={16} height={16} fill='#fff' />
				</CloseButton>
			</ImageContainer>

			<Conditional if={readMore}>
				<button
					className='nextButton'
					onClick={handleNextButtonClick}
					style={{
						visibility: `${
							currentStoryIndex === reviewMedias.length - 1
								? 'hidden'
								: 'visible'
						}`,
					}}
				></button>
			</Conditional>
		</StoryCarouselContainer>
	);
};

export default StoryCarouselMobile;
