import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import {
	Swiper,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import RiveFrame from 'Components/common/riveFrame';
import SwiperIndicator from 'Components/common/swiperIndicator';

import { getThumbnailFromYTVideoUrl } from 'Utils/productUtils';
import { isBot as isBotFromStateUtils } from 'Utils/stateUtils';

import { PRODUCT_BANNER_SIZE, RAMADAN_RIVE_MWEB } from 'Constants/constants';

import colors from 'Static/typography/colors';

import type { GalleryType, ImageUpload, IProductBanner } from './interface';
import { ramadanRiveFrameStyle } from './styles';

const PlayButton = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PlayButton' */ 'Components/common/video/playButton'
		),
);
const PhotoGallery = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PhotoGallery' */ 'Components/mobile/photoGallery'
		),
	{
		ssr: false,
	},
);

const SwiperContainer = styled.div`
	overflow: hidden;
	position: relative;
`;

const CarouselContainer = styled.div`
	overflow: hidden;
	position: relative;
	background-color: ${colors.DARK_PURPLE_BANNER_BG};
	aspect-ratio: 16/10;

	.carousel-image > img {
		height: 100% !important;
		object-fit: cover;
	}
`;

const PaginatorWrapper = styled.div`
	position: absolute;
	bottom: 0;
	display: flex;
	width: 100%;
	z-index: 2;
	padding: 0.25rem 1.5rem;
`;

const DOTS_LIMIT = 5;
const MOBILE_DOT_SIZE = 6;
const MOBILE_DOT_MARGIN = 3;
const MOBILE_TAB_SIZE = 24;
const MOBILE_TAB_MARGIN = 3;

const IMAGE_BANNER_WIDTH = PRODUCT_BANNER_SIZE.MOBILE.WIDTH;
const IMAGE_BANNER_HEIGHT = PRODUCT_BANNER_SIZE.MOBILE.HEIGHT;
const TAB_MAP = {
	gallery: 'Headout Gallery',
	reviews: 'Guest Snapshots',
};

const ProductBannerCarousel: React.FC<
	React.PropsWithChildren<IProductBanner>
> = ({
	imageUploads,
	videoUrl,
	reviews,
	excludeHolidayTheming,
	onSwipe,
	onGalleryOpen,
	onGalleryChange,
	onGalleryMediaClick,
}) => {
	const { isBot } = useSelector(state => ({
		isBot: isBotFromStateUtils(state),
	}));

	const [activeSlide, setActiveSlide] = useState(0);
	const [currentPaginationIndex, setCurrentPaginationIndex] = useState(0);
	const [isGalleryOpen, setGalleryOpen] = useState(false);
	const [galleryMedias, setGalleryMedias] = useState(imageUploads);
	const swiperRef = useRef<TSwiperRefActions | null>(null);

	const onSlideChanged = (e: TSwiperSlideChangedCbProps) => {
		if (e.index === undefined) return;

		setActiveSlide(e.index);
		onSwipe(e);
	};

	const onBannerClick = useCallback(() => {
		setGalleryOpen(true);
		onGalleryOpen?.();
		onGalleryChange('Headout Gallery');
	}, [onGalleryOpen, onGalleryChange]);

	const renderBannerImages = useCallback(
		(item: ImageUpload, index: number) => {
			const showPlayButton = !!videoUrl && currentPaginationIndex === 0;

			return (
				<div key={item.alt + index} className='carousel-image'>
					<Image
						width={IMAGE_BANNER_WIDTH}
						height={IMAGE_BANNER_HEIGHT}
						density={2.1}
						src={item.url}
						alt={item.alt}
						priority={index === 0}
					/>
					{showPlayButton && <PlayButton onClick={onBannerClick} />}
				</div>
			);
		},
		[currentPaginationIndex, onBannerClick, videoUrl],
	);

	const getBannerComponents = () => imageUploads.map(renderBannerImages);

	useEffect(() => {
		const addVideoToGallery = (youtubeUrl: string) => {
			const thumbnailUrl = getThumbnailFromYTVideoUrl(youtubeUrl);

			const video = {
				url: thumbnailUrl,
				alt: 'Youtube Video',
				youtubeUrl,
			};

			setGalleryMedias([video, ...galleryMedias]);
		};

		if (videoUrl) {
			addVideoToGallery(videoUrl);
		}
	}, [videoUrl]);

	const containerWidthOverride =
		(DOTS_LIMIT - 1) * (MOBILE_DOT_SIZE + 2 * MOBILE_DOT_MARGIN) +
		(MOBILE_TAB_SIZE + 2 * MOBILE_TAB_MARGIN);

	return (
		<>
			<SwiperContainer>
				<CarouselContainer
					role='button'
					aria-label='View gallery images'
					onClick={onBannerClick}
				>
					<Conditional if={!excludeHolidayTheming}>
						<RiveFrame
							src={RAMADAN_RIVE_MWEB}
							stateMachines='State Machine 1'
							className={ramadanRiveFrameStyle}
						/>
					</Conditional>

					<Swiper
						loop
						swiperRef={swiperRef}
						autoPlay={!isBot && !isGalleryOpen}
						pauseAutoPlayOnHover
						allowLoopOnMobile
						onSlideChanged={onSlideChanged}
						beforeChangeCallback={setCurrentPaginationIndex}
						isMobile
					>
						{getBannerComponents()}
					</Swiper>

					<Conditional if={imageUploads?.length}>
						<PaginatorWrapper>
							<SwiperIndicator
								activeIndex={currentPaginationIndex}
								total={galleryMedias.length}
								limit={DOTS_LIMIT}
								size={1.2}
								paginatorType='TimedPaginator'
								containerWidthOverride={containerWidthOverride}
								marginOverride={6}
								activeSlideTimer={3000}
								tabSize={1.5}
								dotSize={0.375}
							/>
						</PaginatorWrapper>
					</Conditional>
				</CarouselContainer>
			</SwiperContainer>

			<Conditional if={isGalleryOpen}>
				<PhotoGallery
					isGalleryOpen
					initialIndex={
						activeSlide === 0 && videoUrl
							? 0
							: videoUrl
							? activeSlide + 1
							: activeSlide
					}
					onClose={() => {
						setGalleryOpen(false);
						swiperRef.current?.nextSlide();
					}}
					videoUrl={videoUrl}
					imageUploads={galleryMedias}
					reviews={reviews || []}
					backgroundZIndex={100001}
					onTabClick={tabState => {
						const galleryType = TAB_MAP[tabState];
						onGalleryChange(galleryType as GalleryType);
					}}
					onImagePreviewClick={(tabState, index) => {
						const galleryType = TAB_MAP[tabState];
						const mediaItem = galleryMedias[index];

						onGalleryMediaClick(
							galleryType as GalleryType,
							!!mediaItem?.youtubeUrl,
						);
					}}
				/>
			</Conditional>
		</>
	);
};

export default ProductBannerCarousel;
