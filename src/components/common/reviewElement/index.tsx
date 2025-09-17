import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { Link, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LateralCarousel from 'Components/common/lateralCarousel';
import LinkCTA from 'Components/common/linkCTA';
import LP from 'Components/common/localizedTags/localizedParagraph';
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
import { getCurrentPage } from 'Utils/stateUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import type { TReviewMedia } from 'ReduxTypes/review';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DEFAULT_REVIEWER_NAME,
	LANGUAGE_SORT_ORDER,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import type { TProps } from './interface';
import {
	CountryAndDateContainer,
	DesktopCarouselContainer,
	MobileCarouselContainer,
	MobileCarouselLastSlide,
	MobileCarouselWrapper,
	RatingContainer,
	ReviewContent,
	ReviewContentWrapper,
	ReviewDateTime,
	ReviewerCountryFlag,
	ReviewerCountryName,
	ReviewerImage,
	ReviewHeader,
	ReviewHeaderCompact,
	ReviewInfo,
	ReviewWrapper,
	StyledLinkWrapper,
	verifiedReviewContainer,
} from './style';

export default function ReviewElement({
	nonCustomerName,
	rating,
	content,
	reviewerImageUrl,
	reviewTime,
	reviewMedias = [],
	nonCustomerCountryCode,
	nonCustomerCountryName,
	translatedContent,
	useTranslatedContent,
	sourceLanguage,
	currentLanguage = 'en',
	isExpanded = false,
	tourGroup,
	compactHeader,
	showCountryFlag = true,
	onImageClick,
	isPopupItem = false,
	disableImageClick = false,
	isPartner = false,
	ratingPosition,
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
		return capitalizeFirstLetter(
			(nonCustomerName ?? '').toLowerCase().trim() ===
				DEFAULT_REVIEWER_NAME
				? nonCustomerName ?? ''
				: getFirstName(nonCustomerName),
		);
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
		if (!disableImageClick && (!onImageClick || onImageClick(index))) {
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
				density={2.1}
				layout={'fill'}
				src={url}
				alt='review-image'
				onClick={() => onMediaClick(index)}
				enhance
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
				density={2.1}
				src={url}
				alt='review-image'
				enhance
			/>

			<Conditional if={index === 2 && balanceImages && !isPopupItem}>
				<MobileCarouselLastSlide $isExpanded={isExpanded}>
					<div className='flexContainer'>
						<p className='balanceImages'>{strings.SEE_MORE}</p>
					</div>
				</MobileCarouselLastSlide>
			</Conditional>
		</MobileCarouselWrapper>
	));

	const currentPage = useSelector(state => getCurrentPage(state));
	const hideCountryFlag =
		!showCountryFlag ||
		currentPage === PAGE_TYPE.EXPERIENCE ||
		currentPage === PAGE_TYPE.REVIEW;

	const isMobile = !PlatformUtils.isDesktop();
	return (
		<>
			<ReviewStoryWrapper
				nonCustomerName={nonCustomerName ?? ''}
				rating={rating}
				reviewMedias={reviewMedias}
				content={reviewContent}
				reviewerImageUrl={
					reviewerImageUrl ?? getRandomImage(nonCustomerName || '')
				}
				reviewTime={reviewTime}
				reviewStoryRef={reviewStoryRef}
				nonCustomerCountryCode={nonCustomerCountryCode}
				nonCustomerCountryName={nonCustomerCountryName}
			/>

			<ReviewWrapper $isExpanded={isExpanded}>
				<RenderOneOf
					positionalConditions={[
						Boolean(compactHeader),
						!compactHeader,
					]}
				>
					<ReviewHeaderCompact>
						<ReviewerImage>
							<Image
								className='reviewer-image'
								alt={nonCustomerName}
								src={
									reviewerImageUrl ??
									getRandomImage(nonCustomerName || '')
								}
								width={isExpanded ? 36 : 48}
								height={isExpanded ? 36 : 48}
								density={2.1}
							/>
						</ReviewerImage>

						<ReviewInfo>
							<LP className='reviewer-name block'>
								{getCapitalizedFirstName()}
							</LP>

							<ReviewDateTime>
								<Text textStyle={'ui.label.regular'}>
									{getReviewTime}
									<span className={verifiedReviewContainer}>
										{isPartner
											? strings.REVIEWS_SECTION
													.VERIFIED_REVIEW
											: strings.REVIEWS_SECTION
													.TRUST_VB_TAG}
									</span>
								</Text>
							</ReviewDateTime>
						</ReviewInfo>
						<RatingContainer>
							<Rating
								value={rating}
								fillColor={colors.BRAND_COLORS.HEADOUT_CANDY}
							/>
						</RatingContainer>
					</ReviewHeaderCompact>

					<ReviewHeader
						$isExpanded={isExpanded}
						$hasCountryDetails={
							!!nonCustomerCountryName && !hideCountryFlag
						}
						$ratingPosition={ratingPosition}
					>
						<ReviewerImage $isExpanded={isExpanded}>
							<Image
								className='reviewer-image'
								alt={nonCustomerName}
								src={
									reviewerImageUrl ??
									getRandomImage(nonCustomerName || '')
								}
								width={isExpanded ? 36 : 42}
								height={isExpanded ? 36 : 42}
								density={2.1}
							/>
							<Conditional
								if={nonCustomerCountryCode && !hideCountryFlag}
							>
								<ReviewerCountryFlag $isExpanded={isExpanded}>
									<Image
										src={getCountryFlagUrl(
											nonCustomerCountryCode!,
										)}
										alt={
											nonCustomerCountryCode ??
											'country flag'
										}
										height={14}
										width={14}
										density={2.1}
										className='country-flag'
									/>
								</ReviewerCountryFlag>
							</Conditional>
						</ReviewerImage>

						<LP className='reviewer-name block'>
							<Text textStyle={'ui.label.medium.heavy'}>
								{getCapitalizedFirstName()}
							</Text>
						</LP>

						<RatingContainer $isExpanded={isExpanded}>
							<Rating
								value={rating}
								fillColor={colors.BRAND_COLORS.HEADOUT_CANDY}
							/>
						</RatingContainer>

						<CountryAndDateContainer>
							<Conditional
								if={nonCustomerCountryName && !hideCountryFlag}
							>
								<ReviewerCountryName $isExpanded={isExpanded}>
									{nonCustomerCountryName}
								</ReviewerCountryName>
							</Conditional>
							<Conditional if={!isExpanded}>
								<LSpan className='review-time'>
									<Text textStyle={'ui.label.small'}>
										{getReviewTime}
										<span
											className={verifiedReviewContainer}
										>
											{isPartner
												? strings.REVIEWS_SECTION
														.VERIFIED_REVIEW
												: strings.REVIEWS_SECTION
														.TRUST_VB_TAG}
										</span>
									</Text>
								</LSpan>
							</Conditional>
						</CountryAndDateContainer>
					</ReviewHeader>
				</RenderOneOf>

				<Conditional if={reviewMedias?.length && isExpanded}>
					<MobileCarouselContainer
						className='mobile-carousel-container'
						$isExpanded={isExpanded}
					>
						{mobileCarousel}
					</MobileCarouselContainer>
				</Conditional>

				<Conditional if={reviewContent}>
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
							<Link
								text={
									readMore
										? `${strings.READ_MORE} +`
										: `${strings.SEE_LESS} -`
								}
								size={isMobile ? 'regular' : 'medium'}
								heavy
								as={'button'}
								onClick={toggleContent}
								underline={false}
								className={css({
									marginTop: 'space.2',
								})}
							/>
						</Conditional>
						<Conditional if={useTranslatedContent}>
							<Link
								onClick={toggleReviewContent}
								as={'button'}
								size={isMobile ? 'regular' : 'medium'}
								className={css({
									marginTop: 'space.4',
									color: 'core.linkblue.700',
								})}
								underline={false}
								text={
									reviewContent === content
										? strings.formatString(
												strings.REVIEW_LOC.TRANSLATE,
												// @ts-ignore-next-line. To be fixed by the code owner
												strings.REVIEW_LOC.LANGUAGES[
													currentLanguage.toUpperCase()
												] ??
													strings.REVIEW_LOC.LANGUAGES
														.EN,
										  )
										: isSupportedLanguage
										? strings.formatString(
												strings.REVIEW_LOC
													.VIEW_ORIGINAL,
												// @ts-ignore-next-line. To be fixed by the code owner
												strings.REVIEW_LOC.LANGUAGES[
													sourceLanguage!.toUpperCase()
												] ??
													strings.REVIEW_LOC.LANGUAGES
														.EN,
										  )
										: strings.REVIEW_LOC
												.VIEW_ORIGINAL_NO_LANG
								}
							/>
						</Conditional>
					</ReviewContentWrapper>
				</Conditional>

				<Conditional if={reviewMedias.length && !isExpanded}>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<DesktopCarouselContainer
							$disableImageClick={disableImageClick}
						>
							<LateralCarousel {...LateralCarouselSetting}>
								{DesktopCarousel}
							</LateralCarousel>
						</DesktopCarouselContainer>

						<MobileCarouselContainer $isPopupItem={isPopupItem}>
							{mobileCarousel}
						</MobileCarouselContainer>
					</RenderOneOf>
				</Conditional>
				<Conditional if={isExpanded && tourGroup}>
					<StyledLinkWrapper>
						<LinkCTA
							as='anchor'
							href={tourGroup?.url ?? ''}
							className='block'
							text={tourGroup?.urlText ?? ''}
							size='small'
							onClick={() => {
								trackEvent({
									eventName: 'Collection Page CTA Clicked',
									[ANALYTICS_PROPERTIES.CTA_TYPE]:
										'View Experience',
								});
							}}
						/>
					</StyledLinkWrapper>
				</Conditional>
			</ReviewWrapper>
		</>
	);
}
