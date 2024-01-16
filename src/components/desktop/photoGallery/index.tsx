import { useEffect, useRef } from 'react';
import classNames from 'classnames';
import dayjs from 'dayjs';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Modal from 'Components/common/modal';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { TAB_STATES, usePhotoGallery } from 'Hooks/usePhotoGallery';
import { getFirstName } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import {
	CaptionContainer,
	CloseButton,
	MainMediaContainer,
	PhotoGalleryHeader,
	PhotoGalleryMediaContainer,
	PhotoGallerySidebar,
	PhotoGalleryTabs,
	PhotoGalleryWrapper,
	PreviewContainer,
	PreviewItem,
	TopWrapper,
	UserContainer,
	UserImageWrapper,
} from './style';

type ImageUpload = {
	url: string;
	alt: string;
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
	videoUrl?: string;
	onClose: () => void;
	onTabClick?: (tabState: TabState) => void;
	onImagePreviewClick?: (tabState: TabState, index: number) => void;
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
}: PhotoGalleryProps) => {
	const modalRef = useRef<HTMLDivElement | null>(null);
	const {
		ref,
		imageList,
		activeIndex,
		activeSection,
		jumpToIndex,
		activeElementRef,
		mediaForReviews,
		setActiveIndex,
		handlePreviewClick,
		handleTabClick,
	} = usePhotoGallery({
		imageUploads,
		reviews,
	});

	useCaptureClickOutside(modalRef, onClose);

	useEffect(() => {
		if (initialIndex) setActiveIndex(initialIndex);

		if (activeSection !== TAB_STATES.GALLERY) {
			handleTabClick(TAB_STATES.GALLERY);
		}
	}, [initialIndex]);

	const GalleryTabClassnames = classNames({
		active: activeSection === TAB_STATES.GALLERY,
	});

	const ReviewTabClassnames = classNames({
		active: activeSection === TAB_STATES.REVIEWS,
	});

	const reviewData = imageList[activeIndex] as any;
	const reviewTime =
		reviewData?.reviewTime &&
		dayjs(reviewData.reviewTime).format('MMM, YYYY');

	return (
		<PhotoGalleryWrapper>
			<Modal open={showGallery}>
				<div className='gallery-modal' ref={modalRef}>
					<TopWrapper>
						<PhotoGalleryHeader>
							<LH2>{productName}</LH2>
							<CloseButton
								onClick={onClose}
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
									{strings.SELECT_PAGE_REVAMP.HEADOUT_GALLERY}
								</button>

								<button
									className={ReviewTabClassnames}
									onClick={() => {
										onTabClick?.(TAB_STATES.REVIEWS);
										handleTabClick(TAB_STATES.REVIEWS);
									}}
								>
									{strings.SELECT_PAGE_REVAMP.GUEST_SNAPSHOTS}
								</button>
							</PhotoGalleryTabs>
						</Conditional>
					</TopWrapper>

					<PhotoGalleryMediaContainer>
						<MainMediaContainer>
							<Swiper
								swiperRef={ref}
								nextPrevControls='show'
								onSlideChanged={e => {
									setActiveIndex(e.index);
								}}
								hasRoundedCorners={true}
							>
								{imageList?.map((item: any, index) => {
									return (
										<Image
											style={{
												width: 'auto',
											}}
											key={index}
											width={800}
											height={500}
											layout='fill'
											src={item?.url}
											alt={item?.name}
											enhance={
												activeSection ===
													TAB_STATES['REVIEWS'] &&
												reviewData
											}
										/>
									);
								})}
							</Swiper>
						</MainMediaContainer>

						<div className='separator' />

						<PhotoGallerySidebar>
							<PreviewContainer>
								{imageList?.map((item, index: number) => {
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
							<UserContainer>
								<UserImageWrapper>
									<Image
										src={reviewData?.reviewerImageUrl}
										height={32}
										width={32}
										alt={reviewData?.nonCustomerName}
										enhance
									/>
								</UserImageWrapper>

								<p>
									{getFirstName(reviewData?.nonCustomerName)}
								</p>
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
