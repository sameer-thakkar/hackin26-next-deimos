import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import type { TSliderCardProps } from 'Components/common/expandableCard/interface';
import { StyledSliderCard } from 'Components/common/expandableCard/styles';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Video from 'Components/common/video';

import useOnScreen from 'Hooks/useOnScreen';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { smoothScrollToWithLinearEasing } from 'Utils/scrollUtils';

import { BASE_ROOT_FONT_SIZE } from 'Constants/constants';

const CARD_ACTION_TIMEOUT_TIMER = 150;

const ExpandableSliderCard = ({
	rank,
	showRankTag = false,
	scaleUpEffect = false,
	useAdaptiveExpand,
	isExpanded,
	onMouseEnter,
	onMouseLeave,
	visibleIndices,
	setVisibleIndices,
	expandedCardId,
	setInitialCarouselScroll,
	carouselGap,
	isTwoCardVariant,
	index,
	trackCardExpanded,
	trackCardInView,
	cardContentBody,
	cardContentFooter,
	noDescription,
	urlSlug,
	onClick,
	media,
	skipWidthTransition = false,
	expandedContentLineClamp = 5,
	expandedContentHeight,
}: TSliderCardProps) => {
	const isDesktop = PlatformUtils.isDesktop();

	const COLLAPSED_IMAGE_HEIGHT = isDesktop ? 347 : 322;
	const COLLAPSED_IMAGE_WIDTH = isDesktop ? 384 : 270;
	const FULL_IMAGE_WIDTH = isDesktop ? 792 : 270;
	const EXPANDED_IMAGE_HEIGHT = isDesktop ? 347 : COLLAPSED_IMAGE_HEIGHT;
	const EXPANDED_IMAGE_WIDTH = isDesktop ? 555 : COLLAPSED_IMAGE_WIDTH;

	const expandTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	const descriptionContainerRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLDivElement | null>(null);
	const arrowButtonListRef = useRef<HTMLElement | null>(null);

	const [isDescriptionClamped, setIsDescriptionClamped] = useState(true);
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	const router = useRouter();

	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: isDesktop ? 0.9 : 0.6,
		},
	});
	useEffect(() => {
		if (useAdaptiveExpand) {
			updateVisibleIndices();
		}
		if (!isDesktop && isOnScreen) {
			trackCardExpanded?.();
		}
	}, [isOnScreen, isDesktop]);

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
		if (cardRef?.current) {
			arrowButtonListRef.current =
				cardRef.current?.closest('.arrow-button-list') ?? null;
		}
	}, [cardRef]);

	useEffect(() => {
		if (!trackCardInView) return;
		if (!cardRef.current) return;
		if (isOnScreen && !isViewedEventTracked) {
			trackCardInView(index);
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, isViewedEventTracked]);

	const updateVisibleIndices = () => {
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

	const handleAdaptiveScroll = () => {
		if (!cardRef.current) return;

		const carouselElement = arrowButtonListRef?.current;
		if (
			carouselElement && // Lateral carousel in use
			Math.max(...Array.from(visibleIndices ?? [])) === rank && // if the current slide is the last one
			!expandedCardId // currently theres no card in expanded state
		) {
			debouncedStoreInitialCarouselScroll();
			const carouselOffset = carouselGap ?? 0;
			const derivedCarouselOffset =
				(carouselOffset *
					parseFloat(
						getComputedStyle(document.documentElement).fontSize,
					)) /
				BASE_ROOT_FONT_SIZE;
			const cardWidth = cardRef.current.getBoundingClientRect().width;
			const left = Math.ceil(
				carouselElement.scrollLeft + cardWidth + derivedCarouselOffset,
			);
			smoothScrollToWithLinearEasing(carouselElement, left, 230);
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
				onMouseEnter?.(index);
				trackCardExpanded?.();
			}
		}, CARD_ACTION_TIMEOUT_TIMER);
	};

	const handleCardMouseLeave = () => {
		if (expandTimeoutRef?.current) clearTimeout(expandTimeoutRef.current);

		collapseTimeoutRef.current = setTimeout(() => {
			onMouseLeave?.(index);
		}, CARD_ACTION_TIMEOUT_TIMER);
	};

	const handleCardClick = (e: MouseEvent<HTMLDivElement>) => {
		if (urlSlug) {
			router.push(urlSlug);
		}
		onClick?.(e);
	};

	const debouncedHandleCardMouseEnter = debounce(handleCardMouseEnter, 100);
	const debouncedHandleCardMouseLeave = debounce(handleCardMouseLeave, 100);

	const { image, video } = media;
	const shouldPlayVideo = isDesktop ? isExpanded : isOnScreen;

	return (
		<StyledSliderCard
			className={isExpanded ? 'expanded' : ''}
			ref={cardRef}
			onMouseEnter={debouncedHandleCardMouseEnter}
			onMouseLeave={debouncedHandleCardMouseLeave}
			onClick={handleCardClick}
			$skipTransition={skipWidthTransition} // skip animation for the last card as we are sliding the carousel to left for the same
			$isExpanded={isExpanded} //dweb hovered card
			$wideCardVariant={isTwoCardVariant} //2 card grid variant
			$hasNoDescription={noDescription}
			$scaleUpEffect={scaleUpEffect}
			$isOnScreen={isOnScreen}
			$hideDescriptionByDefault={!isDesktop && !isOnScreen} // hide for mobile when not on screen
			$overflowingDescription={isDescriptionClamped} //increase the height when expanded if theres extra content available to show
			$expandedContentLineClamp={expandedContentLineClamp}
			$expandedContentHeight={expandedContentHeight}
			$cursor={urlSlug ? 'pointer' : 'auto'}
		>
			<Conditional if={showRankTag && rank}>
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
							src={image.url}
							alt={image.metadata?.altText ?? ''}
							priority
							density={1.5}
						/>
					</div>
				</Conditional>
				<Conditional if={shouldPlayVideo}>
					<div className='card-video-container'>
						<Video
							url={video?.url}
							isBanner
							isMuted
							shouldAutoPlay
							width={
								!noDescription
									? EXPANDED_IMAGE_WIDTH
									: FULL_IMAGE_WIDTH
							}
							height={EXPANDED_IMAGE_HEIGHT}
							fallbackImage={{
								url: image.url,
								altText: image.metadata?.altText,
							}}
							preventVideoClickEventPropagation={false}
						/>
					</div>
				</Conditional>
				<div className='card-content'>
					{cardContentBody(descriptionContainerRef)}
					<LSpan className='card-content-pricing'>
						{cardContentFooter?.()}
					</LSpan>
				</div>
			</div>
		</StyledSliderCard>
	);
};

export default ExpandableSliderCard;

/* 
#TODO1: check visible indices usecase - if its just to calculate if the current slide in view is the last one, then calculate that by rank / CARDS_PER_SLIDE
visbileIndices doesnt get updated on slides going out of view on hover
*/
