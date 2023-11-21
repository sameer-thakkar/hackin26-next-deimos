import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import { SwiperSlideChangedCbProps } from 'Components/common/customSwiper/interface';
import Image from 'Components/common/image';
import SwiperIndicator from 'Components/common/swiperIndicator';

import usePageLoaded from 'Hooks/usePageLoaded';

import { PRODUCT_BANNER_SIZE } from 'Constants/constants';

import colors from 'Static/typography/colors';

import { GalleryType, ImageUpload, IProductBanner } from './interface';

const PhotoGallery = dynamic(() => import('Components/mobile/photoGallery'));
const YoutubeVideo = dynamic(() => import('Components/common/youtubeVideo'), {
	ssr: false,
});

const SwiperContainer = styled.div`
	overflow: hidden;
	position: relative;
`;

const CarouselContainer = styled.div`
	overflow: hidden;
	position: relative;
	background-color: ${colors.DARK_PURPLE_BANNER_BG};
	height: 272px;

	.plyr {
		height: 100%;

		&__poster {
			background-size: cover;
		}

		&__control--overlaid {
			top: 45%;
		}
	}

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
	padding: 0.4rem 2.4rem;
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

const ProductBannerCarousel: React.FC<IProductBanner> = ({
	imageUploads,
	videoUrl,
	reviews,
	onSwipe,
	onGalleryOpen,
	onGalleryChange,
	onGalleryMediaClick,
}) => {
	const hasPageLoaded = usePageLoaded();
	const [activeSlide, setActiveSlide] = useState(0);
	const [isGalleryOpen, setGalleryOpen] = useState(false);
	const [galleryMedias, setGalleryMedias] = useState(imageUploads);

	const onSlideChanged = (e: SwiperSlideChangedCbProps) => {
		setActiveSlide(e.index);
		onSwipe(e);
	};

	const onBannerClick = () => {
		setGalleryOpen(true);
		onGalleryOpen?.();
		onGalleryChange('Headout Gallery');
	};

	const renderBannerImages = useCallback(
		(item: ImageUpload, index: number) => (
			<div key={item.alt + index} className='carousel-image'>
				<Image
					width={IMAGE_BANNER_WIDTH}
					height={IMAGE_BANNER_HEIGHT}
					src={item.url}
					alt={item.alt}
					priority={index === 0}
				/>
			</div>
		),
		[],
	);

	const overridePlyrBehavior = () => {
		const plyrButton: HTMLButtonElement | null = document.querySelector(
			'button.plyr__control--overlaid',
		);
		const plyrThumbnail: HTMLDivElement | null =
			document.querySelector('div.plyr__poster');

		if (plyrButton) {
			plyrButton.disabled = true;
			plyrButton.ariaDisabled = 'true';
		}

		if (plyrThumbnail) {
			const thumbnailComputedStyle =
				getComputedStyle(plyrThumbnail).backgroundImage;
			const thumbnailUrl = thumbnailComputedStyle.replace(
				/url\(["']?(.*?)["']?\)/,
				'$1',
			);

			const media = {
				url: thumbnailUrl,
				alt: 'YouTube Thumbnail Image',
				youtubeUrl: videoUrl,
			};

			setGalleryMedias([media, ...galleryMedias]);
		}
	};

	const getBannerComponents = ({
		hasPageLoaded,
	}: {
		hasPageLoaded: boolean;
	}) => {
		const media = hasPageLoaded
			? imageUploads.map(renderBannerImages)
			: imageUploads.slice(0, 1).map(renderBannerImages);

		if (videoUrl) {
			return [
				<YoutubeVideo
					key='carousel-yt-video'
					videoUrl={videoUrl}
					onReady={overridePlyrBehavior}
					loop
					fullscreenOnPlay
					isMobile
				/>,
				...media,
			];
		}

		return media;
	};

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
					<Swiper
						loop
						autoPlay
						pauseAutoPlayOnHover
						allowLoopOnMobile
						onSlideChanged={onSlideChanged}
					>
						{getBannerComponents({ hasPageLoaded })}
					</Swiper>

					<Conditional if={imageUploads?.length && hasPageLoaded}>
						<PaginatorWrapper>
							<SwiperIndicator
								activeIndex={activeSlide}
								total={galleryMedias.length}
								limit={DOTS_LIMIT}
								size={1.2}
								paginatorType='TimedPaginator'
								containerWidthOverride={containerWidthOverride}
								marginOverride={6}
								activeSlideTimer={3000}
								tabSize={2.4}
								dotSize={0.6}
							/>
						</PaginatorWrapper>
					</Conditional>
				</CarouselContainer>
			</SwiperContainer>

			<Conditional if={isGalleryOpen}>
				<PhotoGallery
					onClose={() => {
						setGalleryOpen(false);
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
