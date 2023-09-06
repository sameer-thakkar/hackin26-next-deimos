import classNames from 'classnames';
import dayjs from 'dayjs';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { usePhotoGallery } from 'Hooks/usePhotoGallery';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { DummyImage } from '../skeletonLoader';

import { GalleryImage } from './GalleryImage';
import { OverlayCarousel } from './overlayCarousel';
import {
	CaptionContainer,
	CarouselImage,
	GalleryContainer,
	ImagePreview,
	Pill,
	PreviewContainer,
	SwipeContainer,
	TabContainer,
	UserContainer,
	UserImageWrapper,
} from './styles';

type ImageUpload = {
	url: string;
	alt: string;
};

type Review = {
	reviewerImageUrl: string;
	nonCustomerName: string;
	reviewTime: string;
};

type PhotoGalleryProps = {
	imageUploads: ImageUpload[];
	onClose: () => void;
	reviews: Review[];
	activeTab?: string;
};

const TAB_STATES = {
	GALLERY: 'gallery',
	REVIEWS: 'reviews',
};

const PhotoGallery = ({
	imageUploads,
	onClose,
	reviews,
	activeTab,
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
		onClose,
		reviews,
		activeTab,
	});

	const GalleryTabClassnames = classNames({
		active: activeSection === TAB_STATES.GALLERY,
	});

	const ReviewTabClassnames = classNames({
		active: activeSection === TAB_STATES.REVIEWS,
	});

	return (
		<SlideUpPopup
			onClose={onClose}
			heading={strings.SELECT_PAGE_REVAMP.PHOTO_GALLERY}
			backgroundZIndex={1000}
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
				borderRadius: '1.2rem 1.2rem 0 0',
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
							onClick={() => handleTabClick(TAB_STATES.GALLERY)}
							className={GalleryTabClassnames}
						>
							{strings.SELECT_PAGE_REVAMP.HEADOUT_GALLERY}
						</p>
						<p
							onClick={() => handleTabClick(TAB_STATES.REVIEWS)}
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
										<UserContainer>
											<UserImageWrapper>
												<div>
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
												</div>
												<p>{item?.nonCustomerName}</p>
											</UserImageWrapper>
											<span>{reviewTime}</span>
										</UserContainer>
									</Conditional>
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
									<CaptionContainer>
										<Pill>
											<span>
												{index + 1}/{imageList.length}
											</span>
										</Pill>
									</CaptionContainer>
								</div>
							);
						})}
					</Swiper>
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
										index !== activeIndex &&
											handlePreviewClick(index);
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
