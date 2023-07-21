import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import Conditional from 'Components/common/conditional';
import LateralCarousel from 'Components/common/lateralCarousel';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import TravelerMediaStoryCarousel from 'Components/common/travelerMediaCarousel';

import { trackEvent } from 'Utils/analytics';
import { getImgixImageUrlFixed, sanitiseImageUrl } from 'Utils/imageUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import type { TProps, TReviewMediaMappedToReview } from './interface';
import {
	MobileCarousel,
	ModalContainer,
	ModalStoryContainer,
	StyledContainer,
	StyledHeading,
	StyledImage,
} from './style';

const TravelerMedia = ({
	fetchReviews,
	reviews,
	isDesktop,
	total,
	nextOffset,
	isFetching,
	tgid,
	lang = 'en',
}: TProps) => {
	const [reviewMedias, setReviewMedias] = useState<
		TReviewMediaMappedToReview[]
	>([]);
	const [reviewIndex, setReviewIndex] = useState<number>(-1);
	const [mediaIndex, setMediaIndex] = useState<number>();
	const [showStoryCarousel, setShowStoryCarousel] = useState(false);
	const [lastObserved, setLastObserved] = useState(-1);
	const [shouldFetch, toggleFetchTrigger] = useState(false);
	const [currentLanguage, changeCurrentLanguageTo] = useState(lang);

	const observer = useRef<IntersectionObserver | null>(null);

	const imageHeight = isDesktop ? 240 : 130;
	const imageWidth = isDesktop ? 180 : 98;

	const generalReviewFetchConditions = useCallback(
		(condition?: boolean) =>
			reviews &&
			(reviewIndex >= reviews.length - 3 || condition) &&
			nextOffset &&
			total &&
			reviews.length < total &&
			nextOffset < total &&
			!isFetching &&
			fetchReviews &&
			tgid,
		[
			reviews,
			reviewIndex,
			nextOffset,
			total,
			isFetching,
			fetchReviews,
			tgid,
		],
	);

	const fetchReviewsIfPossible = useCallback(
		(condition?: boolean) => {
			if (!generalReviewFetchConditions(condition)) return;
			const limit = Math.min(total! - nextOffset!, 4);
			fetchReviews!(tgid!, nextOffset, limit);
		},
		[nextOffset, total, generalReviewFetchConditions],
	);

	useEffect(() => {
		if (shouldFetch) fetchReviewsIfPossible(true);
		toggleFetchTrigger(false);
	}, [shouldFetch, fetchReviewsIfPossible]);

	useEffect(() => {
		if (!reviews) return;

		const reviewMediaMapping: TReviewMediaMappedToReview[] = [];
		reviews.forEach((review, i) => {
			review.reviewMedias.forEach((media, j) => {
				reviewMediaMapping.push({
					...media,
					url: getImgixImageUrlFixed({
						url: sanitiseImageUrl({ url: media.url }),
						height: imageHeight,
						width: imageWidth,
					}),
					reviewIndex: i,
					mediaIndex: j,
				});
			});
		});

		if (reviewMediaMapping.length >= 2) {
			setReviewMedias(reviewMediaMapping);
		}
	}, [reviews]);

	useEffect(() => {
		if (
			!reviewMedias.length ||
			nextOffset === total ||
			reviews?.length === total
		)
			return;

		const watchIndex = reviewMedias.length - 5;
		if (watchIndex < 0 || lastObserved >= watchIndex) return;
		if (lastObserved !== -1 && observer) {
			observer.current?.disconnect();
		}

		const { mediaIndex, reviewIndex } = reviewMedias[watchIndex];
		const watchElement = document.querySelector(
			`.traveler-media[data-index='${reviewIndex}'][data-media-index='${mediaIndex}']`,
		);
		if (watchElement) {
			const currentObserver =
				observer.current ??
				new IntersectionObserver(([entry]) => {
					if (entry.isIntersecting) toggleFetchTrigger(!shouldFetch);
				});
			currentObserver?.observe(watchElement);
			observer.current ??= currentObserver;
			setLastObserved(watchIndex);
		}

		return () => {
			if (!observer.current || lastObserved === -1) return;
			observer.current.disconnect();
		};
	}, [reviewMedias, lastObserved]);

	useEffect(() => {
		if (lang !== currentLanguage) {
			setLastObserved(-1);
			changeCurrentLanguageTo(lang);
		}
	}, [lang, currentLanguage]);

	const selectMedia = (
		reviewIndex: number,
		mediaIndex: number,
		netIndex: number,
	) => {
		setMediaIndex(mediaIndex);
		setReviewIndex(reviewIndex);
		setShowStoryCarousel(true);
		if (netIndex >= reviewMedias.length - 3) fetchReviewsIfPossible();
		trackEvent({
			eventName: 'Guest Snapshot Clicked',
			ranking: netIndex + 1,
		});
		const { rating } = reviews![reviewIndex];
		trackEvent({
			eventName: 'Story Mode Opened',
			[ANALYTICS_PROPERTIES.RATING]: rating,
		});
	};

	const updateMediaIndexTo = (index: number) => {
		setMediaIndex(index);
		const { rating } = reviews![reviewIndex];
		if (rating)
			trackEvent({
				eventName: 'Reviews Media Previewed',
				[ANALYTICS_PROPERTIES.RATING]: rating,
			});
		fetchReviewsIfPossible();
	};

	if (
		!reviewMedias ||
		!reviews ||
		reviewMedias.length <= 1 ||
		!nextOffset ||
		!total
	)
		return null;

	return (
		<StyledContainer>
			<StyledHeading>{strings.TRAVELER_MEDIA}</StyledHeading>
			<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
				<LateralCarousel
					className='traveler-media-carousel'
					elementsToShow={4}
					elementsToSlide={4}
					isCardsArrowsRequired
					isCollectionCarousel
				>
					{reviewMedias.map(
						({ url, reviewIndex, mediaIndex, fileName }, index) => (
							<StyledImage
								onClick={() =>
									selectMedia(reviewIndex, mediaIndex, index)
								}
								$width={imageWidth}
								$height={imageHeight}
								className='traveler-media'
								data-index={reviewIndex}
								data-media-index={mediaIndex}
							>
								<Image
									src={url}
									width={imageWidth}
									height={imageHeight}
									alt={fileName}
								/>
							</StyledImage>
						),
					)}
				</LateralCarousel>
				<MobileCarousel>
					{reviewMedias.map(
						({ url, reviewIndex, mediaIndex, fileName }, index) => (
							<StyledImage
								onClick={() =>
									selectMedia(reviewIndex, mediaIndex, index)
								}
								$width={imageWidth}
								$height={imageHeight}
								className='traveler-media'
								data-index={reviewIndex}
								data-media-index={mediaIndex}
							>
								<Image
									src={url}
									width={imageWidth}
									height={imageHeight}
									alt={fileName}
								/>
							</StyledImage>
						),
					)}
				</MobileCarousel>
			</RenderOneOf>

			<Conditional if={reviewIndex !== -1}>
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
							<TravelerMediaStoryCarousel
								reviewIndex={reviewIndex}
								mediaIndex={mediaIndex ?? 0}
								reviews={reviews}
								updateMediaIndexTo={updateMediaIndexTo}
								updateReviewIndexTo={setReviewIndex}
								isDesktop={isDesktop}
								hideCarousel={() => setShowStoryCarousel(false)}
							/>
						</ModalStoryContainer>
					</Modal>
				</ModalContainer>
			</Conditional>
		</StyledContainer>
	);
};

export default TravelerMedia;
