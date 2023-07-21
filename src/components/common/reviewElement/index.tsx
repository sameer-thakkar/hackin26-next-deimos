import React, { useEffect, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LateralCarousel from 'Components/common/lateralCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';
import ReviewStoryWrapper from 'Components/common/reviewCarouselStoryWrapper';
import type { TReviewStoryRef } from 'Components/common/reviewCarouselStoryWrapper/interface';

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

import type { TProps } from './interface';
import {
	DesktopCarouselContainer,
	LocalizeText,
	MobileCarouselContainer,
	MobileCarouselLastSlide,
	MobileCarouselWrapper,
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
	const reviewContentRef = useRef<HTMLDivElement>(null);
	const reviewStoryRef = useRef<TReviewStoryRef>(null);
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

	const DesktopCarousel = reviewMedias?.map(({ url }, index) => (
		<div className='review-image-container' key={index}>
			<Image
				width={180}
				height={240}
				layout={'fill'}
				src={url}
				alt='review-image'
				onClick={() => reviewStoryRef.current?.showStory(index, rating)}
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
				onClick={() => reviewStoryRef.current?.showStory(index, rating)}
			/>

			<Conditional if={index === 2 && balanceImages}>
				<MobileCarouselLastSlide
					onClick={() => reviewStoryRef.current?.showStory(0)}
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
			<ReviewStoryWrapper
				nonCustomerName={nonCustomerName}
				rating={rating}
				reviewMedias={reviewMedias}
				content={reviewContent}
				reviewerImageUrl={reviewerImageUrl}
				reviewTime={reviewTime}
				reviewStoryRef={reviewStoryRef}
			/>

			<ReviewWrapper>
				<ReviewHeader>
					<ReviewerImage>
						<Image
							className='reviewer-image'
							// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
							alt={nonCustomerName}
							src={reviewerImageUrl ?? ''}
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
