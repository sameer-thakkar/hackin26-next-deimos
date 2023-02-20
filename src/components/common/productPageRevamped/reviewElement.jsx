import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment-timezone';
import { getFontDetailsByLabel } from '@headout/aer';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/productPageRevamped/rating';
import LateralCarousel from 'Components/common/lateralCarousel';
import Conditional from 'Components/common/conditional';
import Modal from 'Components/common/modal';
import StoryCarouselDesktop from 'Components/desktop/productPageRevamped/storyCarousel';
import StoryCarouselMobile from 'Components/mobile/productPageRevamped/storyCarousel';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { trackEvent } from 'Utils/analytics';
import { strings } from 'Constants/strings';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { VARIANTS } from 'Constants/experiments';

const ReviewWrapper = styled.div`
	position: relative;
	margin-top: 3.2rem;

	@media (max-width: 768px) {
		max-width: 100%;
		word-break: break-word;
	}
`;

const ReviewHeader = styled.div`
	display: grid;
	grid-template-columns: max-content min-content auto;
	grid-template-rows: repeat(2, max-content);
	grid-column-gap: 0.5rem;

	margin: 1rem 0 1.6rem 0;
	align-items: center;

	.review-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
		margin-left: auto;
	}

	.reviewer-name {
		overflow: hidden;
		width: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-overflow: ellipsis;
		word-wrap: break-word;
		white-space: nowrap;
		margin-bottom: 0.4rem;
	}

	@media (max-width: 768px) {
		.reviewer-name {
			margin-bottom: 0.2rem;
		}
	}
`;

const ReviewerImage = styled.div`
	grid-row-start: span 2;
	margin-right: 0.8rem;
	width: 4.8rem;
	height: 4.8rem;

	.reviewer-image {
		border-radius: 50%;
		margin: 0 auto;
	}
`;

const RatingContainer = styled.div`
	grid-column-start: span 2;
	margin-top: -24px;
`;

const ReviewContentWrapper = styled.div`
	display: inline-block;
	flex: 1;
	word-break: break-word;
	hyphens: auto;
`;

const ReviewContent = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	display: -webkit-box;
	-webkit-line-clamp: ${({ readMore }) => (readMore ? 2 : null)};
	-webkit-box-orient: vertical;
	overflow: hidden;

	@media (max-width: 768px) {
		line-height: 2rem;
		font-size: 1.4rem;
	}
`;

const ReadMoreBtn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	margin-top: 0.4rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
`;

const DesktopCarouselContainer = styled.div`
	max-width: 79.2rem;
	margin: 20px 0 32px 0;
	width: 100%;

	.review-media-carousel {
		border-radius: 0.6rem;

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.review-image-container {
			width: 18rem;
			height: 24rem;
			margin-right: 2.4rem;
			border-radius: 0.6rem;
			cursor: pointer;

			img {
				width: 18rem;
				height: 24rem;
				border-radius: 0.6rem;
			}
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 12rem;
		}
	}
`;

const MobileCarouselContainer = styled.div`
	display: flex;
	margin-top: 1.6rem;
	margin-bottom: 3.2rem;
`;

const MobileCarouselWrapper = styled.div`
	width: 9.8rem;
	height: 13.2rem;
	margin-right: 1.6rem;
	overflow: hidden;
	border-radius: 0.4rem;

	:last-child {
		margin-right: 0;
		position: relative;
	}
`;

const MobileCarouselLastSlide = styled.div`
	background: linear-gradient(0deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6));
	width: 9.8rem;
	height: 13.2rem;
	margin-right: 1.6rem;
	overflow: hidden;
	border-radius: 0.4rem;
	color: ${colors.WHITE};
	position: absolute;
	top: 0;

	.flexContainer {
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: center;
	}

	.balanceImages {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const ModalStoryContainer = styled.div`
	.modal-story-carousel {
		max-width: 79.2rem;
		margin: 2rem 0 3.2rem 0;
		width: 100%;
		position: relative;

		.modal-stoty-container {
			width: 43.8rem;
			height: 70rem;
		}

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 35rem;
			right: -5rem;
			padding: 10rem;
		}

		.prev-button-wrapper {
			left: -5rem;
		}
	}
`;

const ModalContainer = styled.div`
	.story-modal-container {
		background: ${colors.BLACK};
		z-index: 200001;
		padding: 0;
		margin: 0;
	}

	.core-modal-content {
		background: none;
		min-width: auto;
		min-height: 70rem;
	}
`;

export default function ReviewElement({
	nonCustomerName,
	rating,
	content,
	reviewerImageUrl,
	reviewTime,
	reviewMedias,
	experimentVariant,
}) {
	const getReviewTime = moment(reviewTime).format('MMM, YYYY');
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const [showStoryCarousel, setShowStoryCarousel] = useState(false);
	const [storyIndex, setStoryIndex] = useState(0);
	const reviewContentRef = useRef(null);
	const isDesktop = PlatformUtils.isDesktop();
	const getCapitalizedFirstName = () => {
		return capitalizeFirstLetter(getFirstName(nonCustomerName));
	};

	const imageUrl = getImgixImageUrlFixed({
		url: reviewerImageUrl,
		width: 48,
		height: 48,
		compression: 60,
	});

	const toggleContent = () => {
		setReadMore(!readMore);

		trackEvent({
			eventName: 'Read More Clicked',
			[ANALYTICS_PROPERTIES.RATING]: rating,
			[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]: !!reviewMedias?.length,
		});
	};

	useEffect(() => {
		const scrollHeight = reviewContentRef?.current?.scrollHeight;
		const offsetHeight = reviewContentRef?.current?.offsetHeight;
		const shouldShowButton = scrollHeight > offsetHeight;
		setShowMoreBtn(shouldShowButton);
	}, [content]);

	const LateralCarouselSetting = {
		className: 'review-media-carousel',
		elementsToShow: 4,
		elementsToSlide: 1,
		isCardsArrowsRequired: true,
		isCollectionCarousel: true,
	};

	const storyPreviewed = (index, rating) => {
		setShowStoryCarousel(true);
		setStoryIndex(index);
		trackEvent({
			eventName: 'Reviews Media Previewed',
			[ANALYTICS_PROPERTIES.RATING]: rating,
		});
	};

	const DesktopCarousel = reviewMedias?.map(({ url }, index) => (
		<div className='review-image-container' key={index}>
			<Image
				width={180}
				height={240}
				layout={'fill'}
				src={url}
				alt='review-image'
				onClick={() => storyPreviewed(index, rating)}
			/>
		</div>
	));

	let mobileMedia = reviewMedias;
	const maxImagesToBeDisplayed = 3;
	const balanceImages = mobileMedia?.length - maxImagesToBeDisplayed;

	if (reviewMedias?.length > maxImagesToBeDisplayed) {
		mobileMedia = reviewMedias?.slice(0, maxImagesToBeDisplayed);
	}

	const mobileCarousel = mobileMedia?.map(({ url }, index) => (
		<MobileCarouselWrapper key={index}>
			<Image
				width={98}
				height={132}
				src={url}
				alt='review-image'
				onClick={() => storyPreviewed(index, rating)}
			/>
			<Conditional if={index === 2 && balanceImages}>
				<MobileCarouselLastSlide
					onClick={() => {
						setShowStoryCarousel(true);
						setStoryIndex(0);
					}}
				>
					<div className='flexContainer'>
						<p className='balanceImages'>
							+{balanceImages}{' '}
							{balanceImages === 1
								? strings.MORE_PHOTO
								: strings.MORE_PHOTOS}
						</p>
					</div>
				</MobileCarouselLastSlide>
			</Conditional>
		</MobileCarouselWrapper>
	));

	return (
		<>
			<Conditional if={showStoryCarousel}>
				<ModalContainer>
					<Modal
						open={showStoryCarousel}
						containerClassName={'story-modal-container'}
						contentClassName={'core-modal-content'}
						onRequestClose={() => {
							setShowStoryCarousel(false);
							trackEvent({
								eventName: 'Story Mode Closed',
							});
						}}
						dimensionsStyle={{
							marginTop: '10rem',
							marginBottom: '10rem',
						}}
					>
						<ModalStoryContainer>
							{isDesktop ? (
								<StoryCarouselDesktop
									storyIndex={storyIndex}
									reviewMedias={reviewMedias}
									content={content}
									rating={rating}
									customerName={nonCustomerName}
									imageURL={imageUrl}
									reviewTime={reviewTime}
									setShowStoryCarousel={setShowStoryCarousel}
								/>
							) : (
								<StoryCarouselMobile
									storyIndex={storyIndex}
									reviewMedias={reviewMedias}
									content={content}
									rating={rating}
									customerName={nonCustomerName}
									imageURL={imageUrl}
									reviewTime={reviewTime}
									setShowStoryCarousel={setShowStoryCarousel}
								/>
							)}
						</ModalStoryContainer>
					</Modal>
				</ModalContainer>
			</Conditional>

			<ReviewWrapper>
				<ReviewHeader>
					<ReviewerImage>
						<Image
							className='reviewer-image'
							alt={nonCustomerName}
							src={imageUrl}
							width={48}
							height={48}
						/>
					</ReviewerImage>

					<LSpan className='reviewer-name'>
						{getCapitalizedFirstName()}
					</LSpan>

					<LSpan className='review-time'>{getReviewTime}</LSpan>

					<RatingContainer>
						<Rating value={rating} fillColor={colors.CANDY_PINK} />
					</RatingContainer>
				</ReviewHeader>

				<ReviewContentWrapper>
					<ReviewContent
						ref={reviewContentRef}
						readMore={readMore}
						className='translate'
					>
						{content}
					</ReviewContent>
					<Conditional if={showMoreBtn}>
						<ReadMoreBtn
							className='read-more'
							onClick={toggleContent}
						>
							{readMore
								? `${strings.READ_MORE} +`
								: `${strings.SEE_LESS} -`}
						</ReadMoreBtn>
					</Conditional>
				</ReviewContentWrapper>

				<Conditional
					if={
						isDesktop &&
						reviewMedias?.length &&
						experimentVariant === VARIANTS.SHOW_REVIEW_MEDIA
					}
				>
					<DesktopCarouselContainer>
						<LateralCarousel {...LateralCarouselSetting}>
							{DesktopCarousel}
						</LateralCarousel>
					</DesktopCarouselContainer>
				</Conditional>

				<Conditional
					if={
						!isDesktop &&
						reviewMedias?.length &&
						experimentVariant === VARIANTS.SHOW_REVIEW_MEDIA
					}
				>
					<MobileCarouselContainer>
						{mobileCarousel}
					</MobileCarouselContainer>
				</Conditional>
			</ReviewWrapper>
		</>
	);
}

ReviewElement.propTypes = {
	nonCustomerName: PropTypes.string,
	rating: PropTypes.number,
	title: PropTypes.string,
	content: PropTypes.string,
	reviewerImageUrl: PropTypes.string,
	reviewTime: PropTypes.number,
	reviewMedias: PropTypes.array,
};
