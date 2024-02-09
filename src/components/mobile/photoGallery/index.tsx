import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import dayjs from 'dayjs';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';
import { DummyImage } from 'Components/mobile/mbSelectScreen/skeletonLoader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { TAB_STATES, usePhotoGallery } from 'Hooks/usePhotoGallery';
import { getCountryFlagUrl } from 'Utils/imageUtils';
import { getFirstName } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { GalleryImage } from './GalleryImage';
import { OverlayCarousel } from './overlayCarousel';
import {
	CaptionContainer,
	CarouselImage,
	CarouselVideo,
	GalleryContainer,
	ImagePreview,
	Pill,
	PreviewContainer,
	SwipeContainer,
	TabContainer,
	UserContainer,
	UserCountryFlag,
	UserCountryName,
	UserImageContainer,
	UserImageWrapper,
	UserName,
} from './styles';

const YoutubeVideo = dynamic(
	() =>
		import(
			/* webpackChunkName: 'YoutubeVideo' */ 'Components/common/youtubeVideo'
		),
);

type ImageUpload = {
	url: string;
	alt: string;
};

type Review = {
	reviewerImageUrl: string;
	nonCustomerName: string;
	reviewTime: string;
};

type TabState = 'gallery' | 'reviews';

type PhotoGalleryProps = {
	isGalleryOpen?: boolean;
	initialIndex?: number;
	imageUploads: ImageUpload[];
	onOpen?: () => void;
	onClose: () => void;
	reviews: Review[];
	videoUrl?: string;
	backgroundZIndex?: number;
	onTabClick?: (tabState: TabState) => void;
	onImagePreviewClick?: (tabState: TabState, index: number) => void;
};

const PhotoGallery = ({
	isGalleryOpen,
	initialIndex,
	imageUploads,
	onOpen,
	onClose,
	reviews,
	backgroundZIndex,
	onTabClick,
	onImagePreviewClick,
}: PhotoGalleryProps) => {
	const {
		activeIndex,
		jumpToIndex,
		activeSection,
		animationState,
		imageList,
		imageData,
		height,
		width,
		ref,
		containerRef,
		activeElementRef,
		overlayRef,
		setActiveIndex,
		mediaForReviews,
		handlePreviewClick,
		onAnimationEnd,
		handleTabClick,
	} = usePhotoGallery({
		imageUploads,
		onOpen,
		onClose,
		reviews,
	});

	const GalleryTabClassnames = classNames({
		active: activeSection === TAB_STATES.GALLERY,
	});

	const ReviewTabClassnames = classNames({
		active: activeSection === TAB_STATES.REVIEWS,
	});

	useEffect(() => {
		if (initialIndex) setActiveIndex(initialIndex);
		if (activeSection !== TAB_STATES.GALLERY) {
			handleTabClick(TAB_STATES.GALLERY);
		}
	}, [isGalleryOpen]);

	return (
		<SlideUpPopup
			onClose={onClose}
			heading={strings.SELECT_PAGE_REVAMP.PHOTO_GALLERY}
			backgroundZIndex={backgroundZIndex ?? 1000}
			headerStyles={{
				background: colors.GREY[22],
				textAlign: 'center',
				color: colors.WHITE,
				padding: '1.6rem 2.4rem',
				borderRadius: '1.2rem 1.2rem 0 0',
			}}
			bodyStyles={{
				padding: 0,
				overflow: 'hidden',
				height: '75vh',
			}}
			wrapperStyles={{
				padding: 0,
				background: 'transparent',
				overflow: 'unset',
			}}
			headingStyles={{ color: colors.WHITE }}
			hideScrollBar
			takeContentHeight
			closeAnimationDelay={200}
		>
			<Conditional if={mediaForReviews?.length > 0}>
				<TabContainer $activeSection={activeSection}>
					<div>
						<p
							onClick={() => {
								onTabClick?.(TAB_STATES.GALLERY as 'gallery');
								handleTabClick(TAB_STATES.GALLERY);
							}}
							className={GalleryTabClassnames}
						>
							{strings.SELECT_PAGE_REVAMP.HEADOUT_GALLERY}
						</p>
						<p
							onClick={() => {
								onTabClick?.(TAB_STATES.REVIEWS as 'reviews');
								handleTabClick(TAB_STATES.REVIEWS);
							}}
							className={ReviewTabClassnames}
						>
							{strings.SELECT_PAGE_REVAMP.GUEST_SNAPSHOTS}
						</p>
					</div>
				</TabContainer>
			</Conditional>

			<GalleryContainer>
				<SwipeContainer $activeSection={activeSection}>
					<OverlayCarousel
						activeSection={activeSection}
						height={height}
						width={width}
						ref={overlayRef}
						images={imageData}
					/>

					<Swiper
						onSlideChanged={e => {
							setActiveIndex(e.index);
						}}
						swiperRef={ref}
					>
						{imageList?.map((item: any, index: number) => {
							const reviewTime = dayjs(item?.reviewTime).format(
								'MMM, YYYY',
							);

							return (
								<div key={index}>
									<Conditional
										if={activeSection === 'reviews'}
									>
										<UserContainer
											$hasCountryDetails={
												item?.nonCustomerCountryName
											}
										>
											<UserImageWrapper>
												<UserImageContainer>
													<Image
														src={
															item?.reviewerImageUrl
														}
														height={24}
														width={24}
														alt={
															item?.nonCustomerName
														}
													/>
													<DummyImage />
												</UserImageContainer>
												<Conditional
													if={
														item?.nonCustomerCountryCode
													}
												>
													<UserCountryFlag>
														<Image
															src={getCountryFlagUrl(
																item?.nonCustomerCountryCode!,
															)}
															alt={
																item?.nonCustomerCountryCode ??
																'country flag'
															}
															height={14}
															width={14}
															className='country-flag'
														/>
													</UserCountryFlag>
												</Conditional>
											</UserImageWrapper>
											<UserName className='block'>
												{getFirstName(
													item?.nonCustomerName,
												)}
											</UserName>
											<Conditional
												if={
													item?.nonCustomerCountryName
												}
											>
												<UserCountryName className='block'>
													{
														item?.nonCustomerCountryName
													}
												</UserCountryName>
											</Conditional>
											<span>{reviewTime}</span>
										</UserContainer>
									</Conditional>

									<RenderOneOf
										positionalConditions={[
											item.youtubeUrl,
											!item.youtubeUrl,
										]}
									>
										<CarouselVideo>
											<YoutubeVideo
												autoplay={initialIndex === 0}
												isMobile
												videoUrl={item.youtubeUrl}
											/>
										</CarouselVideo>

										<CarouselImage
											$activeSection={activeSection}
											ref={containerRef}
										>
											<GalleryImage
												item={item}
												width={width}
												height={height}
											/>
										</CarouselImage>
									</RenderOneOf>
								</div>
							);
						})}
					</Swiper>
					<CaptionContainer>
						<Pill>
							<span>
								{activeIndex + 1}/{imageList.length}
							</span>
						</Pill>
					</CaptionContainer>
				</SwipeContainer>
				<Conditional if={imageList?.length > 1}>
					<PreviewContainer
						$animationState={animationState}
						onAnimationEnd={onAnimationEnd}
					>
						{imageList?.map((item: any, index: number) => {
							return (
								<ImagePreview
									$isActive={index === jumpToIndex}
									$isLastElement={
										index === imageList?.length - 1
									}
									onClick={() => {
										if (index !== activeIndex) {
											onImagePreviewClick?.(
												activeSection as TabState,
												index,
											);
											handlePreviewClick(index);
										}
									}}
									key={index}
									ref={
										activeIndex === index
											? activeElementRef
											: null
									}
								>
									<GalleryImage
										item={item}
										width={80}
										height={50}
									/>
								</ImagePreview>
							);
						})}
					</PreviewContainer>
				</Conditional>
			</GalleryContainer>
		</SlideUpPopup>
	);
};

PhotoGallery.displayName = 'PhotoGallery';

export default PhotoGallery;
