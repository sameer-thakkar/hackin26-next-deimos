import { useCallback, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { CarouselIndicator } from '@headout/eevee';
import {
	Swiper,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getThumbnailFromYTVideoUrl } from 'Utils/productUtils';
import { isBot as isBotFromStateUtils } from 'Utils/stateUtils';

import { PRODUCT_BANNER_SIZE } from 'Constants/constants';

import colors from 'Static/typography/colors';

import type { GalleryType, ImageUpload, IProductBanner } from './interface';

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

const HolidayTheming = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HolidayTheming' */ 'Components/common/holidayTheming'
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
	padding: 0.25rem 1rem;
`;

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
	primaryCollectionId,
	countryCode,
	onSwipe,
	onGalleryOpen,
	onGalleryChange,
	onGalleryMediaClick,
}) => {
	const { isBot } = useAppSelector(state => ({
		isBot: isBotFromStateUtils(state),
	}));

	const [activeSlide, setActiveSlide] = useState(0);
	const [currentPaginationIndex, setCurrentPaginationIndex] = useState(0);
	const [isGalleryOpen, setGalleryOpen] = useState(false);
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
			const showPlayButton =
				!!videoUrl && index === 0 && currentPaginationIndex === 0;

			return (
				<div key={item.alt + index} className='carousel-image'>
					<Image
						width={IMAGE_BANNER_WIDTH}
						height={IMAGE_BANNER_HEIGHT}
						density={1.5}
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

	const bannerComponents = useMemo(
		() => imageUploads.map(renderBannerImages),
		[imageUploads, renderBannerImages],
	);

	const galleryMedias = useMemo(() => {
		if (videoUrl) {
			const thumbnailUrl = getThumbnailFromYTVideoUrl(videoUrl);

			const video = {
				url: thumbnailUrl,
				alt: 'Youtube Video',
				youtubeUrl: videoUrl,
			};

			return [video, ...imageUploads];
		}

		return imageUploads;
	}, [imageUploads, videoUrl]);

	return (
		<>
			<SwiperContainer>
				<CarouselContainer
					role='button'
					aria-label='View gallery images'
					onClick={onBannerClick}
				>
					<HolidayTheming
						isMobile
						country={countryCode ?? ''}
						primaryCollectionId={primaryCollectionId}
					/>

					<Swiper
						loop
						swiperRef={swiperRef}
						autoPlay={!isBot && !isGalleryOpen}
						pauseAutoPlayOnHover
						allowLoopOnMobile
						onSlideChanged={onSlideChanged}
						beforeChangeCallback={setCurrentPaginationIndex}
						isMobile
						slideThrottleTimer={100}
					>
						{bannerComponents}
					</Swiper>

					<Conditional if={imageUploads?.length}>
						<PaginatorWrapper>
							<CarouselIndicator
								currentPage={currentPaginationIndex + 1}
								intervalMs={3000}
								onChange={page =>
									setCurrentPaginationIndex(page - 1)
								}
								totalPages={galleryMedias.length}
								isTimed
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
