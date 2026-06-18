import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import dayjs from 'dayjs';

import { Swiper } from '@headout/espeon/components/common/CustomSwiper';
import type { SystemStyleObject } from '@headout/pixie/types';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { TAB_STATES, usePhotoGallery } from 'Hooks/usePhotoGallery';
import { getFirstName } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	CaptionContainer,
	CloseButton,
	MainMediaContainer,
	PhotoGalleryHeader,
	PhotoGalleryMediaContainer,
	PhotoGallerySidebar,
	PhotoGalleryTabs,
	PhotoGalleryWrapper,
	Pill,
	PreviewContainer,
	PreviewItem,
	TopWrapper,
	UserContainer,
	UserCountryName,
	UserImageWrapper,
	UserName,
} from './style';

const YoutubeVideo = dynamic(
	() =>
		import(
			/* webpackChunkName: 'YoutubeVideo' */ 'Components/common/youtubeVideo'
		),
	{
		ssr: false,
	},
);

type ImageUpload = {
	url: string;
	alt: string;
	youtubeUrl?: string;
};

type Review = {
	reviewerImageUrl: string;
	nonCustomerName: string;
	reviewTime: string;
};

export type TabState = 'gallery' | 'reviews';

type PhotoGalleryProps = {
	productName: string;
	showGallery: boolean;
	initialIndex: number;
	imageUploads: ImageUpload[];
	reviews: Review[];
	onClose: () => void;
	onTabClick?: (tabState: TabState) => void;
	onImagePreviewClick?: (tabState: TabState, index: number) => void;
	onActiveIndexChange?: (index: number) => void;
	slidesWrapperOverrideStyles?: SystemStyleObject;
	slideOverrideStyles?: SystemStyleObject;
};

const PhotoGallery = ({
	productName,
	showGallery,
	imageUploads,
	reviews,
	initialIndex,
	onClose,
	onTabClick,
	onImagePreviewClick,
	onActiveIndexChange,
	slidesWrapperOverrideStyles = {},
	slideOverrideStyles = {},
}: PhotoGalleryProps) => {
	const intl = useIntlAdapter();
	const modalRef = useRef<HTMLDivElement | null>(null);
	const {
		ref,
		imageList: mediaList,
		activeIndex,
		activeSection,
		jumpToIndex,
		activeElementRef,
		mediaForReviews,
		setActiveIndex,
		setJumpToIndex,
		handlePreviewClick,
		handleTabClick,
	} = usePhotoGallery({
		imageUploads,
		reviews,
		onActiveIndexChange,
	});
	const jumpToIndexRef = useRef<number>(jumpToIndex);

	useEffect(() => {
		setActiveIndex(0);
	}, [activeSection]);

	useEffect(() => {
		setActiveIndex(initialIndex);

		if (activeSection !== TAB_STATES.GALLERY && reviews.length) {
			handleTabClick(TAB_STATES.GALLERY);
		}
	}, [showGallery]);

	useEffect(() => {
		activeElementRef.current?.scrollIntoView({
			behavior: 'smooth',
			block: 'center',
		});
	}, [activeElementRef.current]);

	useEffect(() => {
		activeElementRef.current?.scrollIntoView({
			behavior: 'smooth',
			block: 'center',
		});
	}, [activeElementRef.current]);

	useEffect(() => {
		jumpToIndexRef.current = jumpToIndex;
	}, [jumpToIndex]);

	const GalleryTabClassnames = classNames({
		active: activeSection === TAB_STATES.GALLERY,
	});

	const ReviewTabClassnames = classNames({
		active: activeSection === TAB_STATES.REVIEWS,
	});

	const reviewData = mediaList[activeIndex] as any;
	const reviewTime =
		reviewData?.reviewTime &&
		dayjs(reviewData.reviewTime).format('MMM, YYYY');

	const handleCloseGallery = () => {
		setActiveIndex(initialIndex);
		handleTabClick(TAB_STATES.GALLERY);
		onClose();
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		switch (event.key) {
			case 'ArrowLeft':
				if (jumpToIndexRef.current > 0) {
					ref.current?.prevSlide();
				}
				break;
			case 'ArrowRight':
				if (jumpToIndexRef.current < mediaList.length - 1) {
					ref.current?.nextSlide();
				}

				break;
			default:
				break;
		}
	};

	useEffect(() => {
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, []);

	useCaptureClickOutside(modalRef, handleCloseGallery);

	return (
		<PhotoGalleryWrapper>
			<Modal
				open={showGallery}
				onRequestClose={handleCloseGallery}
				ariaLabel='Image gallery'
			>
				<div className='gallery-modal' ref={modalRef}>
					<TopWrapper>
						<PhotoGalleryHeader
							$hasMarginBottom={!mediaForReviews?.length}
						>
							<LH2>{productName}</LH2>
							<CloseButton
								onClick={handleCloseGallery}
								aria-label='Close media gallery'
							>
								<CloseIcon height={16} width={16} />
							</CloseButton>
						</PhotoGalleryHeader>

						<Conditional if={mediaForReviews?.length > 0}>
							<PhotoGalleryTabs>
								<button
									className={GalleryTabClassnames}
									onClick={() => {
										onTabClick?.(TAB_STATES.GALLERY);
										handleTabClick(TAB_STATES.GALLERY);
									}}
								>
									{intl.t(
										'SELECT_PAGE_REVAMP.HEADOUT_GALLERY',
									)}
								</button>

								<button
									className={ReviewTabClassnames}
									onClick={() => {
										onTabClick?.(TAB_STATES.REVIEWS);
										handleTabClick(TAB_STATES.REVIEWS);
									}}
								>
									{intl.t(
										'SELECT_PAGE_REVAMP.GUEST_SNAPSHOTS',
									)}
								</button>
							</PhotoGalleryTabs>
						</Conditional>
					</TopWrapper>

					<PhotoGalleryMediaContainer>
						<MainMediaContainer>
							<Pill>
								{jumpToIndex + 1}/{mediaList.length}
							</Pill>
							<Swiper
								key={mediaList?.length}
								swiperRef={ref}
								nextPrevControls='show'
								beforeChangeCallback={index =>
									setJumpToIndex(index)
								}
								hasRoundedCorners={true}
								wrapperOverrideStyles={
									slidesWrapperOverrideStyles
								}
								slideOverrideStyles={slideOverrideStyles}
							>
								{mediaList?.map((item: any, index) => {
									return (
										<RenderOneOf
											key={index}
											positionalConditions={[
												item.youtubeUrl,
												!item.youtubeUrl,
											]}
										>
											<YoutubeVideo
												autoplay={initialIndex === 0}
												isMobile
												videoUrl={item.youtubeUrl}
											/>
											<Image
												style={{
													width: 'auto',
												}}
												width={800}
												height={500}
												density={2.1}
												layout='fill'
												src={item?.url}
												alt={item?.name}
												enhance={
													activeSection ===
														TAB_STATES['REVIEWS'] &&
													reviewData
												}
											/>
										</RenderOneOf>
									);
								})}
							</Swiper>
						</MainMediaContainer>

						<div className='separator' />

						<PhotoGallerySidebar>
							<PreviewContainer>
								{mediaList?.map((item, index: number) => {
									return (
										<PreviewItem
											key={index}
											className={
												index === jumpToIndex
													? 'active'
													: ''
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
											aria-label={`View image - ${index}`}
											ref={
												activeIndex === index
													? (activeElementRef as any)
													: null
											}
										>
											<Image
												width={160}
												height={100}
												density={2.1}
												src={item.url}
												alt={item.alt}
												className={
													index === jumpToIndex
														? 'active'
														: ''
												}
												enhance={
													activeSection ===
														TAB_STATES['REVIEWS'] &&
													reviewData
												}
											/>
										</PreviewItem>
									);
								})}
							</PreviewContainer>
						</PhotoGallerySidebar>
					</PhotoGalleryMediaContainer>

					<CaptionContainer>
						<Conditional
							if={
								activeSection === TAB_STATES['REVIEWS'] &&
								reviewData
							}
						>
							<UserContainer
								$hasCountryDetails={
									reviewData?.nonCustomerCountryName
								}
							>
								<UserImageWrapper>
									<Image
										src={reviewData?.reviewerImageUrl}
										height={32}
										width={32}
										density={2.1}
										alt={reviewData?.nonCustomerName}
										enhance
									/>
								</UserImageWrapper>

								<UserName>
									{getFirstName(reviewData?.nonCustomerName)}
								</UserName>
								<Conditional
									if={reviewData?.nonCustomerCountryName}
								>
									<UserCountryName className='block'>
										{reviewData?.nonCustomerCountryName}
									</UserCountryName>
								</Conditional>
							</UserContainer>

							<span>{reviewTime}</span>
						</Conditional>
					</CaptionContainer>
				</div>
			</Modal>
		</PhotoGalleryWrapper>
	);
};

PhotoGallery.displayName = 'PhotoGallery';

export default PhotoGallery;
