import React, { useEffect, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LateralCarousel from 'Components/common/lateralCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';
import Rating from 'Components/common/rating';
import StoryCarouselDesktop from 'Components/desktop/storyCarousel';
import StoryCarouselMobile from 'Components/mobile/storyCarousel';

import { trackEvent } from 'Utils/analytics';
import dayjs from 'Utils/dayjsUtil';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { LANGUAGE_SORT_ORDER } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { TProps } from './interface';
import {
	DesktopCarouselContainer,
	LocalizeText,
	MobileCarouselContainer,
	MobileCarouselLastSlide,
	MobileCarouselWrapper,
	ModalContainer,
	ModalStoryContainer,
	RatingContainer,
	ReadMoreBtn,
	ReviewContent,
	ReviewContentWrapper,
	ReviewerImage,
	ReviewHeader,
	ReviewWrapper,
} from './style';

export default function ReviewElement({
	nonCustomerName,
	rating,
	content,
	reviewerImageUrl,
	reviewTime,
	reviewMedias,
	experimentVariant,
	translatedContent,
	useTranslatedContent,
	sourceLanguage,
	currentLanguage = 'en',
}: TProps) {
	const getReviewTime = dayjs(reviewTime).format('MMM, YYYY');
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const [showStoryCarousel, setShowStoryCarousel] = useState(false);
	const [storyIndex, setStoryIndex] = useState(0);
	const reviewContentRef = useRef<HTMLDivElement>(null);
	const [reviewContent, setReviewContent] = useState(
		useTranslatedContent ? translatedContent : content,
	);
	const isDesktop = PlatformUtils.isDesktop();

	const isSupportedLanguage =
		sourceLanguage &&
		LANGUAGE_SORT_ORDER.includes(sourceLanguage.toLowerCase());

	const getCapitalizedFirstName = () => {
		return capitalizeFirstLetter(getFirstName(nonCustomerName));
	};

	const toggleReviewContent = () => {
		const shouldTranslate = reviewContent === content;
		const action = shouldTranslate ? 'Translate Review' : 'View Original';
		const finalContent = shouldTranslate ? translatedContent : content;
		setReviewContent(finalContent);
		trackEvent({ eventName: ANALYTICS_EVENTS.REVIEW_LOC, Action: action });
	};

	const imageUrl = getImgixImageUrlFixed({
		url: reviewerImageUrl || '',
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
		if (!reviewContentRef.current || !readMore) return;
		const { scrollHeight, offsetHeight } = reviewContentRef.current;
		const shouldShowButton = scrollHeight > offsetHeight;
		setShowMoreBtn(shouldShowButton);
	}, [reviewContent]);

	const LateralCarouselSetting = {
		className: 'review-media-carousel',
		elementsToShow: 4,
		elementsToSlide: 1,
		isCardsArrowsRequired: true,
		isCollectionCarousel: true,
	};

	const storyPreviewed = (index: any, rating: any) => {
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
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	const balanceImages = mobileMedia?.length - maxImagesToBeDisplayed;

	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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
						// @ts-expect-error TS(2769): No overload matches this call.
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
									content={reviewContent}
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
									content={reviewContent}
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
							// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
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
						{reviewContent}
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
					<Conditional if={useTranslatedContent}>
						<LocalizeText onClick={toggleReviewContent}>
							{reviewContent === content
								? strings.formatString(
										strings.REVIEW_LOC.TRANSLATE,
										strings.REVIEW_LOC.LANGUAGES[
											currentLanguage.toUpperCase()
										],
								  )
								: isSupportedLanguage
								? strings.formatString(
										strings.REVIEW_LOC.VIEW_ORIGINAL,
										strings.REVIEW_LOC.LANGUAGES[
											sourceLanguage!.toUpperCase()
										],
								  )
								: strings.REVIEW_LOC.VIEW_ORIGINAL_NO_LANG}
						</LocalizeText>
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
