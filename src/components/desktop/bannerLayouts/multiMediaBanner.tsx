import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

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

const MediaContainer = styled.div`
	height: 38.75rem;
	width: 104%;
	margin-left: -2%;
	display: flex;
	justify-content: space-between;
	flex-wrap: row-wrap;
	gap: 0.8rem;

	div {
		flex: 1;
	}
`;

const LeftMediaContainer = styled.div<{ $isVideo?: boolean }>`
	position: relative;

	.banner-media {
		transition: filter 0.3s;
		height: 100% !important;
		border-radius: 1.2rem 0 0 1.2rem;
		${({ $isVideo }) =>
			$isVideo ? `background: ${colors.BLACK}` : 'object-fit: cover'};
	}

	img:hover {
		filter: brightness(80%) !important;
	}
`;

const RightColumnImages = styled.div<{ $isSingleImage: boolean }>`
	display: ${({ $isSingleImage }) => ($isSingleImage ? 'block' : 'grid')};
	grid-template-columns: repeat(2, 1fr);
	gap: 0.8rem;

	.media-item {
		transition: filter 0.3s;
		cursor: pointer;

		&:hover {
			filter: brightness(80%);
		}

		height: ${({ $isSingleImage }) =>
			$isSingleImage
				? '100%'
				: 'calc((38.75rem / 2) - 0.4rem)'} !important;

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

const ViewAll = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	position: absolute;
	margin-top: 1.6rem;
	right: -1.2rem;
	background: ${colors.WHITE};
	padding: 0.8rem 0.8rem;
	display: flex;
	gap: 0.4rem;
	border-radius: 0.4rem;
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
	onGalleryChange,
	onGalleryMediaClick,
}: MediaBannerProps) => {
	const [initialIndex, setInitialIndex] = useState(0);
	const [galleryMedia, setGalleryMedia] = useState(imageUploads);
	const [showGallery, setShowGallery] = useState(false);

	const hasVideo = !!experienceVideo?.url;

	const handleShowGallery = (index: number) => {
		onGalleryChange?.(TAB_MAP.gallery);
		setInitialIndex(index);
		setShowGallery(true);
	};

	const renderRightImages = useCallback(() => {
		if (
			(hasVideo && imageUploads.length >= 4) ||
			(!hasVideo && imageUploads.length >= 5)
		) {
			const indexStart = 1,
				indexEnd = 5;
			return imageUploads
				.slice(indexStart, indexEnd)
				.map((image, index) => (
					<div key={index} className='media-item'>
						<Image
							src={image?.url}
							alt={image?.alt}
							width={304}
							height={194}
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
					width={616}
					height={396}
					onClick={() => handleShowGallery(1)}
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
			<MediaContainer>
				<LeftMediaContainer $isVideo={hasVideo}>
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
					$isSingleImage={
						(hasVideo && !imageUploads.length) ||
						(!hasVideo && imageUploads.length < 5)
					}
				>
					{renderRightImages()}
				</RightColumnImages>

				<ViewAll onClick={() => handleShowGallery(0)}>
					<ImageSvg height='18' width='18' />
					{strings.VIEW_ALL_IMAGES}
				</ViewAll>
			</MediaContainer>

			<PhotoGallery
				productName={productName}
				showGallery={showGallery}
				reviews={reviews || []}
				imageUploads={galleryMedia}
				videoUrl={experienceVideo?.url}
				initialIndex={initialIndex}
				onClose={() => setShowGallery(false)}
				onTabClick={tabState => {
					const galleryType = TAB_MAP[tabState];
					onGalleryChange?.(galleryType as GalleryType);
				}}
				onImagePreviewClick={(tabState, _index) => {
					const galleryType = TAB_MAP[tabState];
					onGalleryMediaClick?.(galleryType as GalleryType, false);
				}}
			/>
		</>
	);
};

export default MultiMediaBanner;
