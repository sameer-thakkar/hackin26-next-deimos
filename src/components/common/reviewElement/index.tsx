import React, { useEffect, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LateralCarousel from 'Components/common/lateralCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';
import RenderOneOf from 'Components/common/renderOneOf';
import ReviewStoryWrapper from 'Components/common/reviewCarouselStoryWrapper';
import type { TReviewStoryRef } from 'Components/common/reviewCarouselStoryWrapper/interface';

import { trackEvent } from 'Utils/analytics';
import dayjs from 'Utils/dayjsUtil';
import { onEnterKeyPress } from 'Utils/gen';
import { getCountryFlagUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getRandomImage } from 'Utils/reviewUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import type { TReviewMedia } from 'ReduxTypes/review';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { LANGUAGE_SORT_ORDER } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import LH3 from '../localizedTags/localizedHeading3';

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
	ReviewerCountry,
	ReviewerImage,
	ReviewHeader,
	ReviewWrapper,
	StyledLink,
} from './style';

export default function ReviewElement({
	nonCustomerName,
	rating,
	content,
	reviewerImageUrl,
	reviewTime,
	reviewMedias = [],
	experimentVariant,
	nonCustomerCountryCode,
	nonCustomerCountryName,
	translatedContent,
	useTranslatedContent,
	sourceLanguage,
	currentLanguage = 'en',
	isExpanded = false,
	tourGroup,
	secondaryCity,
	onImageClick,
}: TProps) {
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const [reviewContent, setReviewContent] = useState(
		useTranslatedContent ? translatedContent : content,
	);

	const reviewContentRef = useRef<HTMLDivElement>(null);
	const reviewStoryRef = useRef<TReviewStoryRef>(null);

	const getReviewTime = dayjs(reviewTime).format('MMM, YYYY');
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

	const onMediaClick = (index: number) => {
		if (!onImageClick || onImageClick(index)) {
			reviewStoryRef.current?.showStory(index, rating);
		}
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
				onClick={() => onMediaClick(index)}
			/>
		</div>
	));

	let mobileMedia: TReviewMedia[] = reviewMedias;
	const maxImagesToBeDisplayed = 3;
	const balanceImages = mobileMedia.length - maxImagesToBeDisplayed;

	if (reviewMedias.length > maxImagesToBeDisplayed) {
		mobileMedia = reviewMedias.slice(0, maxImagesToBeDisplayed);
	}

	const mobileCarousel = mobileMedia?.map(({ url }, index) => (
		<MobileCarouselWrapper
			key={index}
			$isExpanded={isExpanded}
			onClick={() => onMediaClick(index)}
			onKeyDown={e => onEnterKeyPress(e, onMediaClick, index)}
			role='button'
			tabIndex={0}
		>
			<Image
				width={isExpanded ? 80 : 98}
				height={isExpanded ? 106 : 132}
				src={url}
				alt='review-image'
			/>

			<Conditional if={index === 2 && balanceImages}>
				<MobileCarouselLastSlide $isExpanded={isExpanded}>
					<div className='flexContainer'>
						<p className='balanceImages'>{strings.SEE_MORE}</p>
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
				reviewerImageUrl={
					reviewerImageUrl ?? getRandomImage(nonCustomerName || '')
				}
				reviewTime={reviewTime}
				reviewStoryRef={reviewStoryRef}
			/>

			<ReviewWrapper $isExpanded={isExpanded}>
				<ReviewHeader $isExpanded={isExpanded}>
					<ReviewerImage $isExpanded={isExpanded}>
						<Image
							className='reviewer-image'
							alt={nonCustomerName}
							src={
								reviewerImageUrl ??
								getRandomImage(nonCustomerName || '')
							}
							width={isExpanded ? 36 : 48}
							height={isExpanded ? 36 : 48}
						/>
					</ReviewerImage>

					<LH3 className='reviewer-name'>
						{getCapitalizedFirstName()}
					</LH3>

					<Conditional if={!isExpanded}>
						<LSpan className='review-time'>{getReviewTime}</LSpan>
					</Conditional>

					<RatingContainer $isExpanded={isExpanded}>
						<Rating value={rating} fillColor={colors.CANDY_PINK} />
					</RatingContainer>

					<Conditional if={isExpanded && nonCustomerCountryCode}>
						<ReviewerCountry>
							<Image
								src={getCountryFlagUrl(nonCustomerCountryCode!)}
								alt={nonCustomerCountryCode ?? 'country flag'}
								height={14}
								width={14}
								className='country-flag'
							/>
							<div className='country-name'>
								{nonCustomerCountryName}
							</div>
						</ReviewerCountry>
					</Conditional>
				</ReviewHeader>

				<Conditional if={reviewMedias?.length && isExpanded}>
					<MobileCarouselContainer $isExpanded={isExpanded}>
						{mobileCarousel}
					</MobileCarouselContainer>
				</Conditional>

				<ReviewContentWrapper>
					<ReviewContent
						ref={reviewContentRef}
						readMore={readMore}
						className='translate'
						$isExpanded={isExpanded}
						$shouldLimitLines={
							reviewMedias.length > 0 && useTranslatedContent
						}
					>
						{reviewContent}
					</ReviewContent>

					<Conditional if={showMoreBtn && !isExpanded}>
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
						<LocalizeText
							onClick={toggleReviewContent}
							$isExpanded={isExpanded}
						>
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
						reviewMedias.length &&
						experimentVariant === VARIANTS.SHOW_REVIEW_MEDIA
					}
				>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<DesktopCarouselContainer>
							<LateralCarousel {...LateralCarouselSetting}>
								{DesktopCarousel}
							</LateralCarousel>
						</DesktopCarouselContainer>
						<MobileCarouselContainer>
							{mobileCarousel}
						</MobileCarouselContainer>
					</RenderOneOf>
				</Conditional>
				<Conditional if={isExpanded && tourGroup}>
					<StyledLink
						href={
							secondaryCity
								? `${tourGroup?.url}?city=${secondaryCity}`
								: tourGroup?.url
						}
						className='block'
						onClick={() => {
							trackEvent({
								eventName: 'Collection Page CTA Clicked',
								[ANALYTICS_PROPERTIES.CTA_TYPE]:
									'View Experience',
							});
						}}
					>
						{tourGroup?.urlText}
					</StyledLink>
				</Conditional>
			</ReviewWrapper>
		</>
	);
}
