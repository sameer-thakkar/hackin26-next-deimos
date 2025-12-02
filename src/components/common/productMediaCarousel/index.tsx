import type { MouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import {
	Swiper,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';

import type { CollectionVideo } from 'Containers/mobile/collectionsPage';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import useOnScreen from 'Hooks/useOnScreen';
import usePageLoaded from 'Hooks/usePageLoaded';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { isBot as isBotfromStateUtils } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import {
	LeftArrowShadow,
	productMediaSlidesWrapperOverrideStyles,
	RightArrowShadow,
	StyledContainer,
} from './style';

const Video = dynamic(
	() => import(/* webpackChunkName: 'Video' */ 'Components/common/video'),
);

type ImageObj = {
	url: string;
	altText?: string;
	alt?: string;
	title?: string;
};

type Props = {
	id: string | number;
	images: Array<ImageObj>;
	video: CollectionVideo | undefined;
	width?: number;
	height?: number;
	isCardActive: boolean;
	priority?: boolean;
	shouldDisablePointerEvents: boolean;
	sectionDataPayload?: Record<string, any>;
	ariaLabel?: string;
	isVisibleInCarousel?: boolean;
};

const dotsLimit = 5;
const mobileDotSize = 6;
const mobileDotMargin = 3;
const mobileTabSize = 24;
const mobileTabMargin = 3;

const ProductCardMediaCarousel = ({
	id,
	images,
	video,
	width,
	height,
	isCardActive,
	priority = false,
	shouldDisablePointerEvents = false,
	sectionDataPayload = {},
	ariaLabel,
	isVisibleInCarousel = true,
}: Props) => {
	const isDesktop = PlatformUtils.isDesktop();
	const { isBot } = useSelector(state => ({
		isBot: isBotfromStateUtils(state),
	}));

	const containerRef = useRef<HTMLDivElement>(null);
	const slider = useRef<TSwiperRefActions>(null);

	const [currentPaginationIndex, setCurrentPaginationIndex] = useState(0);

	const [currentIndex, setCurrentIndex] = useState(0);
	const [isFirstSlideTracked, setIsFirstSlideTracked] = useState(false);
	const [areAllImagesRendered, setAreAllImagesRendered] = useState(false);

	const hasPageLoaded = usePageLoaded();
	const isContainerOnScreen = useOnScreen({
		ref: containerRef,
		options: {
			threshold: 0.8,
		},
		disconnectAfterOneIntersection: true,
	});

	const autoPlayTimeMs =
		currentPaginationIndex === 0 && video?.url ? 15000 : 3000;
	// Disable carousel for len(images) <= 2
	const productImages =
		(isCardActive || areAllImagesRendered || isBot) && images.length > 2
			? images
			: images.slice(0, 1);
	const shouldShowCarousel = isCardActive && productImages.length > 1;

	const trackSlideChange = useCallback(
		({
			index,
			isScrollCustom,
		}: {
			index: number;
			isScrollCustom: boolean;
		}) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.VIDEO.PRODUCT_CARD_IMAGE_VIEWED,
				Ranking: index + 1,
				[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isScrollCustom
					? 'Automatic'
					: 'User',
				...sectionDataPayload,
			});
		},
		[id],
	);

	const onSlideChanged = ({
		index,
		isScrollCustom,
	}: TSwiperSlideChangedCbProps) => {
		if (index === undefined) return;

		setCurrentIndex(index);
		if (isScrollCustom !== null) {
			trackSlideChange({
				index,
				isScrollCustom: isScrollCustom as boolean,
			});
		}
	};

	const onArrowShadowClick = ({
		event,
		direction,
	}: {
		event: MouseEvent<HTMLDivElement>;
		direction: 'left' | 'right';
	}) => {
		event?.stopPropagation();
		direction === 'left'
			? slider?.current?.prevSlide()
			: slider?.current?.nextSlide();
	};

	useEffect(() => {
		if (
			isContainerOnScreen &&
			currentPaginationIndex === 0 &&
			!isFirstSlideTracked
		) {
			trackSlideChange({ index: 0, isScrollCustom: true });
			setIsFirstSlideTracked(true);
		}
	}, [
		currentPaginationIndex,
		isContainerOnScreen,
		isFirstSlideTracked,
		trackSlideChange,
	]);

	useEffect(() => {
		if (areAllImagesRendered) return;

		if (isCardActive) {
			setAreAllImagesRendered(true);
		}
	}, [areAllImagesRendered, isCardActive]);

	return (
		<StyledContainer ref={containerRef}>
			<Swiper
				loop
				hideFromFocusOrder={!isVisibleInCarousel}
				slideFocusable={false}
				swiperRef={slider}
				paginationDots={isCardActive}
				isTimed={!isDesktop}
				onSlideChanged={onSlideChanged}
				nextPrevControls={isDesktop && isCardActive ? 'show' : 'hide'}
				nextPrevControlSize='small'
				nextPrevControlPosX='0.8rem'
				autoPlay={isCardActive && !isDesktop && hasPageLoaded}
				autoPlayTimeMs={autoPlayTimeMs}
				beforeChangeCallback={setCurrentPaginationIndex}
				allowLoopOnMobile
				slideThrottleTimer={0}
				isMobile={!isDesktop}
				wrapperOverrideStyles={
					shouldDisablePointerEvents && !isDesktop
						? productMediaSlidesWrapperOverrideStyles
						: {}
				}
				ariaLabel={ariaLabel}
			>
				{productImages.map((image, i) =>
					video?.url && i === 0 ? (
						<Video
							key={'video-0'}
							url={video.url}
							fallbackImage={video.fallbackImage}
							width={width}
							height={height}
							currentlyPlaying={
								currentIndex === 0 && isCardActive
							}
							eventTracking={true}
							aria={{
								label: video.fallbackImage.altText,
							}}
							preventVideoClickEventPropagation={false}
						/>
					) : (
						<Image
							key={`image-${i}`}
							className='core-carousel-image'
							src={image.url}
							width={width}
							height={height}
							density={2.1}
							alt={image?.altText ?? image?.alt ?? ''}
							title={image?.title}
							layout={'responsive'}
							priority={priority && i === 0}
							loading={
								// load next image in carousel.
								isCardActive &&
								i === currentPaginationIndex + 1 &&
								!(priority && i === 0)
									? 'eager'
									: undefined
							}
						/>
					),
				)}
			</Swiper>
			<Conditional if={isDesktop && shouldShowCarousel}>
				<LeftArrowShadow
					onClick={event =>
						onArrowShadowClick({ event, direction: 'left' })
					}
				/>
				<RightArrowShadow
					onClick={event =>
						onArrowShadowClick({ event, direction: 'right' })
					}
				/>
			</Conditional>
		</StyledContainer>
	);
};

export default ProductCardMediaCarousel;
