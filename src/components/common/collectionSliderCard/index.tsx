import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import type { TCollectionSliderCardProps } from 'Components/common/collectionSliderCard/interface';
import {
	StyledCollectionSliderCard,
	StyledPill,
} from 'Components/common/collectionSliderCard/styles';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Video from 'Components/common/video';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { smoothScrollToWithLinearEasing } from 'Utils/scrollUtils';
import { getCurrenciesMap, getPoiInfoById } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const ThumbsUpIcon = dynamic(
	() => import(/* webpackChunkName: ThumbsUpIcon */ 'Assets/svg/thumbsUp'),
);

const CARD_ACTION_TIMEOUT_TIMER = 150;
const CAROUSEL_MIN_SLIDES_DESK = 3;

const CollectionSliderCard = ({
	collection,
	rank,
	useAdaptiveExpand,
	isLateralCarousel,
	isExpanded,
	onMouseEnter,
	onMouseLeave,
	visibleIndices,
	setVisibleIndices,
	expandedCardId,
	setInitialCarouselScroll,
	carouselGap,
	isTwoCardVariant,
	additionalDataEventProperties = {},
	showPoiInfo,
	animateLastCard = false,
}: TCollectionSliderCardProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const COLLAPSED_IMAGE_HEIGHT = isDesktop ? 347 : 322;
	const COLLAPSED_IMAGE_WIDTH = isDesktop ? 384 : 270;
	const FULL_IMAGE_WIDTH = isDesktop ? 792 : COLLAPSED_IMAGE_WIDTH;
	const EXPANDED_IMAGE_HEIGHT = isDesktop ? 347 : COLLAPSED_IMAGE_HEIGHT;
	const EXPANDED_IMAGE_WIDTH = isDesktop ? 555 : COLLAPSED_IMAGE_WIDTH;
	const expandTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const descriptionContainerRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLAnchorElement | null>(null);
	const arrowButtonListRef = useRef<HTMLElement | null>(null);
	const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
	const [isDescriptionClamped, setIsDescriptionClamped] = useState(true);

	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: isDesktop ? 0.9 : 0.6,
		},
	});
	useEffect(() => {
		if (useAdaptiveExpand) {
			handleVisibleIndices();
		}

		if (!isDesktop) {
			setShouldPlayVideo(isOnScreen);

			if (isOnScreen) {
				trackCardExpanded();
			}
		}
	}, [isOnScreen, isDesktop]);

	useEffect(() => {
		if (isDesktop) {
			setShouldPlayVideo(isExpanded!);
		}
	}, [isExpanded]);

	useEffect(() => {
		if (descriptionContainerRef?.current) {
			const { current: element } = descriptionContainerRef;
			const descriptionElem = element.querySelector(
				'.card-content-description',
			);
			setIsDescriptionClamped(
				descriptionElem?.scrollHeight !== descriptionElem?.clientHeight,
			);
		}
	}, [descriptionContainerRef]);

	useEffect(() => {
		if (cardRef?.current && isLateralCarousel) {
			arrowButtonListRef.current =
				cardRef.current?.closest('.arrow-button-list');
		}
	}, [cardRef]);

	const {
		startingPrice: { listingPrice, currency },
		language,
		cardMedia: { url: cardImageUrl, metadata },
		displayName,
		subtext,
		videos,
		poiId,
		personaAffinityTags,
		urlSlug,
		id,
		name,
	} = collection;

	const { altText: cardImageAltText } = metadata ?? { altText: '' };

	const personaTagsLabel = personaAffinityTags
		?.slice(0, 2)
		.map(({ name }) => name)
		.join(', ');

	const currencyObj = useSelector(
		state => getCurrenciesMap(state)?.[currency],
	);
	const poiInfo = useSelector(state => getPoiInfoById(state, poiId!));

	const handleVisibleIndices = () => {
		if (rank && visibleIndices && setVisibleIndices && !expandedCardId) {
			const newVisibleIndices = new Set(visibleIndices);
			if (isOnScreen) {
				newVisibleIndices.add(rank);
			} else {
				newVisibleIndices.delete(rank);
			}
			setVisibleIndices(newVisibleIndices);
		}
	};

	const getCarouselOffset = () => {
		if (isLateralCarousel && carouselGap) {
			return carouselGap;
		}

		return 0;
	};

	const handleAdaptiveScroll = () => {
		if (cardRef?.current) {
			const carouselElement = arrowButtonListRef?.current;

			if (
				carouselElement &&
				Math.max(...Array.from(visibleIndices ?? [])) === rank &&
				!expandedCardId
			) {
				debouncedStoreInitialCarouselScroll();
				const carouselOffset = getCarouselOffset();
				const left =
					carouselElement.scrollLeft +
					cardRef.current?.clientWidth +
					carouselOffset;
				smoothScrollToWithLinearEasing(carouselElement, left, 230);
			}
		}
	};

	const storeInitialCarouselScroll = () => {
		const carouselElement = arrowButtonListRef?.current;
		setInitialCarouselScroll?.(carouselElement?.scrollLeft ?? 0);
	};

	const debouncedStoreInitialCarouselScroll = debounce(
		() => storeInitialCarouselScroll,
		100,
	);

	const handleCardMouseEnter = () => {
		if (collapseTimeoutRef?.current)
			clearTimeout(collapseTimeoutRef.current);

		expandTimeoutRef.current = setTimeout(() => {
			if (isOnScreen) {
				if (useAdaptiveExpand) {
					handleAdaptiveScroll();
				}
				onMouseEnter?.(collection);
				trackCardExpanded();
			}
		}, CARD_ACTION_TIMEOUT_TIMER);
	};

	const handleCardMouseLeave = () => {
		if (expandTimeoutRef?.current) clearTimeout(expandTimeoutRef.current);

		collapseTimeoutRef.current = setTimeout(() => {
			onMouseLeave?.(collection);
		}, CARD_ACTION_TIMEOUT_TIMER);
	};

	const handleCardClick = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
					.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Collection Card',
			[ANALYTICS_PROPERTIES.EXPANSION_TYPE]: 'Image & Description',
			...additionalDataEventProperties,
		});
	};

	const trackCardExpanded = () => {
		trackEvent({
			eventName: isDesktop
				? ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
						.COLLECTION_CARD_IMAGE_EXPANDED
				: ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
						.COLLECTION_CARD_DESCRIPTION_EXPANDED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Collection Card',
			[ANALYTICS_PROPERTIES.EXPANSION_TYPE]: isDesktop
				? 'Image & Description'
				: 'Description',
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			...additionalDataEventProperties,
		});
	};

	const debouncedHandleCardMouseEnter = debounce(handleCardMouseEnter, 100);
	const debouncedHandleCardMouseLeave = debounce(handleCardMouseLeave, 100);

	return (
		<Link href={urlSlug} passHref>
			<StyledCollectionSliderCard
				onMouseEnter={debouncedHandleCardMouseEnter}
				onMouseLeave={debouncedHandleCardMouseLeave}
				onClick={handleCardClick}
				$isExpanded={isExpanded}
				$isInView={isDesktop || (!isDesktop && isOnScreen)}
				$isLastInScreen={
					Math.max(...Array.from(visibleIndices ?? [])) === rank &&
					rank >= CAROUSEL_MIN_SLIDES_DESK &&
					!animateLastCard
				}
				$isTwoCardVariant={isTwoCardVariant}
				$isDescriptionClamped={isDescriptionClamped}
				$hasNoDescription={!subtext}
				ref={cardRef}
				as={'a'}
			>
				<Conditional if={rank}>
					<div className='card-rank-tag-wrapper'>
						<div className='card-rank-tag-shadow card-rank-tag--shadow-left'></div>
						<div className='card-rank-tag'>
							<p className='card-rank-tag-text'>{rank}</p>
						</div>
						<div className='card-rank-tag-shadow card-rank-tag--shadow-right'></div>
					</div>
				</Conditional>
				<div className='card-body'>
					<Conditional if={!shouldPlayVideo}>
						<div className='card-image-container'>
							<Image
								height={
									isTwoCardVariant
										? EXPANDED_IMAGE_HEIGHT
										: COLLAPSED_IMAGE_HEIGHT
								}
								width={
									isTwoCardVariant
										? EXPANDED_IMAGE_WIDTH
										: COLLAPSED_IMAGE_WIDTH
								}
								src={cardImageUrl}
								alt={cardImageAltText!}
								priority
							/>
						</div>
					</Conditional>
					<Conditional if={shouldPlayVideo}>
						<div className='card-video-container'>
							<Video
								url={videos[0]?.url}
								isBanner
								isMuted
								shouldAutoPlay
								width={
									subtext
										? EXPANDED_IMAGE_WIDTH
										: FULL_IMAGE_WIDTH
								}
								height={EXPANDED_IMAGE_HEIGHT}
								fallbackImage={{
									url: cardImageUrl,
									altText: cardImageAltText,
								}}
							/>
						</div>
					</Conditional>
					<div className='card-content'>
						<div className='content-wrapper'>
							<Conditional if={personaTagsLabel}>
								<div className='card-content-persona-info-container'>
									<ThumbsUpIcon
										height={isDesktop ? 16 : 12}
										width={isDesktop ? 16 : 12}
									/>
									<LSpan className='card-content-persona-info-label'>
										{personaTagsLabel}
									</LSpan>
								</div>
							</Conditional>
							<LH3 className='card-content-heading'>
								{displayName}
							</LH3>
							<Conditional
								if={
									showPoiInfo &&
									(poiInfo?.type || poiInfo?.subType)
								}
							>
								<div className='card-content-pills-container'>
									<Pill
										content={
											poiInfo?.subType! || poiInfo?.type!
										}
									/>
								</div>
							</Conditional>
							<Conditional if={subtext}>
								<div ref={descriptionContainerRef}>
									<LSpan className='card-content-description'>
										{subtext}
									</LSpan>
								</div>
							</Conditional>
						</div>
						<LSpan className='card-content-pricing'>
							{getLocalisedPrice(
								listingPrice,
								currencyObj,
								language,
							)}
						</LSpan>
					</div>
				</div>
			</StyledCollectionSliderCard>
		</Link>
	);
};

const Pill = ({ content }: { content: string }) => {
	return (
		<StyledPill>
			<LSpan className='content-text'>{content}</LSpan>
		</StyledPill>
	);
};

export default CollectionSliderCard;
