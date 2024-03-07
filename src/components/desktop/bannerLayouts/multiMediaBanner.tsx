import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Image from 'Components/common/image';
import { GalleryType } from 'Components/mobile/productBannerCarousel/interface';

import { ImageSvg } from 'Assets/commonSvgs';

import { getThumbnailFromYTVideoUrl } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PlayButton = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PlayButton' */ 'Components/common/video/playButton'
		),
);
const PhotoGallery = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PhotoGallery' */ 'Components/desktop/photoGallery'
		),
	{
		ssr: false,
	},
);

const MediaContainer = styled.div<{
	$isDualLayout: boolean;
	$isRedesigned: boolean;
}>`
	display: flex;
	justify-content: space-between;
	flex-wrap: row-wrap;
	gap: 0.8rem;

	${({ $isRedesigned, $isDualLayout }) =>
		!$isRedesigned
			? `
		width: 104%;
		margin-left: -2%;
		height: 38.75rem;

		.media-container-item {
			flex: 1;
		}
	`
			: `
		height: ${$isDualLayout ? 37.2 : 37.5}rem;
	`}
`;

const LeftMediaContainer = styled.div<{
	$isRedesigned: boolean;
	$isDualLayout: boolean;
	$isVideo?: boolean;
}>`
	position: relative;

	${({ $isRedesigned, $isDualLayout }) =>
		$isRedesigned &&
		`
		width: ${$isDualLayout ? 59.6 : 60}rem;
	`}

	.banner-media {
		transition: filter 0.3s;
		height: 100% !important;
		border-radius: 1.2rem 0 0 1.2rem;
		${({ $isVideo }) =>
			$isVideo ? `background: ${colors.BLACK}` : 'object-fit: cover'};
	}

	img:hover {
		cursor: pointer;
		filter: brightness(80%);
	}
`;

const RightColumnImages = styled.div<{
	$isSingleImage: boolean;
	$isRedesigned: boolean;
}>`
	${({ $isRedesigned, $isSingleImage }) =>
		$isRedesigned &&
		css`
			width: ${$isSingleImage ? 59.6 : 59.2}rem;
		`}

	display: ${({ $isSingleImage }) => ($isSingleImage ? 'block' : 'grid')};
	grid-template-columns: repeat(2, 1fr);
	gap: 0.8rem;

	.media-item {
		transition: filter 0.3s;
		cursor: pointer;

		&:hover {
			filter: brightness(80%);
		}

		height: ${({ $isSingleImage, $isRedesigned }) =>
			$isSingleImage
				? '100%'
				: `calc((${$isRedesigned ? '37.5rem' : '38.75rem'} / 2) - ${
						$isRedesigned ? '0.45rem' : '0.4rem'
				  })`} !important;

		& img {
			height: 100% !important;
			width: 100%;
			object-fit: cover;
			${({ $isSingleImage }) =>
				$isSingleImage && 'border-radius: 0 1.2rem 1.2rem 0'};
		}

		&:nth-child(2) > img {
			border-top-right-radius: 1.2rem;
		}

		&:nth-child(4) > img {
			border-bottom-right-radius: 1.2rem;
		}
	}
`;

const ViewAll = styled.button<{ $isRedesigned: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	position: absolute;
	margin-top: 1.6rem;
	right: -1.2rem;
	background: ${colors.WHITE};
	padding: 0.8rem 0.8rem;
	display: flex;
	gap: 0.4rem;
	border-radius: 0.4rem;

	${({ $isRedesigned }) =>
		$isRedesigned &&
		`
		right: 1.35rem;
	`}
`;

type Media = {
	url: string;
	alt: string;
	title?: string;
	credit?: string;
};

type Review = {
	reviewerImageUrl: string;
	nonCustomerName: string;
	reviewTime: string;
};

type MediaBannerProps = {
	productName: string;
	imageUploads: Media[];
	reviews: Review[];
	experienceVideo: Media;
	isRedesignedVariant: boolean;
	onGalleryChange?: (galleryType: GalleryType) => void;
	onGalleryMediaClick?: (galleryType: GalleryType, isVideo: boolean) => void;
};

const TAB_MAP = {
	gallery: 'Headout Gallery',
	reviews: 'Guest Snapshots',
} as const;

const MultiMediaBanner = ({
	productName,
	imageUploads,
	reviews,
	experienceVideo,
	isRedesignedVariant,
	onGalleryChange,
	onGalleryMediaClick,
}: MediaBannerProps) => {
	const [initialIndex, setInitialIndex] = useState(0);
	const [galleryMedia, setGalleryMedia] = useState(imageUploads);
	const [showGallery, setShowGallery] = useState(false);

	const handleShowGallery = (index: number) => {
		onGalleryChange?.(TAB_MAP.gallery);
		setInitialIndex(index);
		setShowGallery(true);
	};

	const hasVideo = !!experienceVideo?.url;

	const renderRightImages = useCallback(() => {
		if (imageUploads.length >= 5) {
			const indexStart = 1,
				indexEnd = 5;
			return imageUploads
				.slice(indexStart, indexEnd)
				.map((image, index) => (
					<div key={index} className='media-item'>
						<Image
							src={image?.url}
							alt={image?.alt}
							width={isRedesignedVariant ? 292 : 304}
							height={isRedesignedVariant ? 183 : 194}
							onClick={() =>
								handleShowGallery(index + (hasVideo ? +2 : 1))
							}
						/>
					</div>
				));
		}

		return (
			<div className='media-item'>
				<Image
					src={imageUploads[1]?.url}
					alt={imageUploads[1]?.alt}
					width={isRedesignedVariant ? 596 : 616}
					height={isRedesignedVariant ? 372 : 396}
					onClick={() => handleShowGallery(hasVideo ? 2 : 1)}
				/>
			</div>
		);
	}, [imageUploads]);

	useEffect(() => {
		if (experienceVideo?.url) {
			const youtubeUrl = experienceVideo.url;
			const thumbnailUrl = getThumbnailFromYTVideoUrl(youtubeUrl);

			const video = {
				url: thumbnailUrl,
				alt: 'Youtube Video',
				youtubeUrl,
			};

			setGalleryMedia([video, ...galleryMedia]);
		}
	}, [experienceVideo?.url]);

	return (
		<>
			<MediaContainer
				className='media-container'
				$isDualLayout={imageUploads.length < 5}
				$isRedesigned={isRedesignedVariant}
			>
				<LeftMediaContainer
					className='media-container-item'
					$isVideo={hasVideo}
					$isDualLayout={imageUploads.length < 5}
					$isRedesigned={isRedesignedVariant}
				>
					<Image
						priority
						className='banner-media'
						src={imageUploads[0]?.url}
						alt={imageUploads[0]?.alt}
						width={620}
						height={387.5}
						onClick={() => handleShowGallery(0)}
					/>
					{hasVideo && (
						<PlayButton onClick={() => handleShowGallery(0)} />
					)}
				</LeftMediaContainer>

				<RightColumnImages
					className='media-container-item'
					$isSingleImage={imageUploads.length < 5}
					$isRedesigned={isRedesignedVariant}
				>
					{renderRightImages()}
				</RightColumnImages>

				<ViewAll
					onClick={() => handleShowGallery(0)}
					$isRedesigned={isRedesignedVariant}
				>
					<ImageSvg height='18' width='18' />
					{strings.VIEW_ALL_IMAGES}
				</ViewAll>
			</MediaContainer>

			<PhotoGallery
				productName={productName}
				showGallery={showGallery}
				reviews={reviews || []}
				imageUploads={galleryMedia}
				initialIndex={initialIndex}
				onClose={() => setShowGallery(false)}
				onTabClick={tabState => {
					const galleryType = TAB_MAP[tabState];
					onGalleryChange?.(galleryType as GalleryType);
				}}
				onImagePreviewClick={(tabState, index) => {
					const galleryType = TAB_MAP[tabState];
					onGalleryMediaClick?.(
						galleryType as GalleryType,
						hasVideo && index === 0,
					);
				}}
			/>
		</>
	);
};

export default MultiMediaBanner;
