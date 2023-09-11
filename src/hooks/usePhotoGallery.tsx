import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { SwiperRefActions } from 'Components/common/customSwiper/interface';

import { trackEvent } from 'Utils/analytics';
import { getRandomObjectsBetweenIndices } from 'Utils/arrayUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';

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

export const usePhotoGallery = ({
	imageUploads,
	onClose,
	reviews,
	activeTab,
}: PhotoGalleryProps) => {
	const [activeIndex, setActiveIndex] = useState(0);
	const [jumpToIndex, setJumpToIndex] = useState(0);
	const [activeSection, setActiveSection] = useState('gallery');
	const [animationState, setAnimationState] = useState<string>('');
	const [imageList, setImageList] = useState(imageUploads);
	const [imageData, setImageData] = useState(imageList);
	const [{ height, width }, setSlideDimensions] = useState({
		height: 0,
		width: 0,
	});

	const ref = useRef<SwiperRefActions>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const activeElementRef = useRef<HTMLDivElement>(null);
	const overlayRef = useRef<any>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		setActiveIndex(0);
		setJumpToIndex(0);
	}, [activeSection]);

	useEffect(() => {
		trackEventWithRanking(SELECT_PAGE.IMAGE_VIEWED, jumpToIndex + 1);
	}, [jumpToIndex]);

	useEffect(() => {
		const animationTimeout = setTimeout(() => {
			setAnimationState('enter');
		}, 400);

		trackEvent({
			eventName: SELECT_PAGE.IMAGE_GALLERY_OPENED,
			'Tab State': activeTab,
		});

		return () => clearTimeout(animationTimeout);
	}, []);

	useEffect(() => {
		if (ref.current) {
			ref.current.scrollToSlide(activeIndex);
		}

		if (timer?.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			setJumpToIndex(activeIndex);
		}, 300);
	}, [activeIndex]);

	useEffect(() => {
		if (containerRef.current) {
			setSlideDimensions({
				height: containerRef.current.offsetHeight,
				width: containerRef.current.offsetWidth,
			});
		}
	}, [containerRef, activeSection]);

	useEffect(() => {
		if (activeElementRef.current) {
			activeElementRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}
	}, [activeIndex]);

	const getMediaForReviews = useCallback(() => {
		const review = getReviewsWithImageUrls(reviews as any);
		let reviewMediaData: any = [];

		review?.forEach((review: any) => {
			if (review.reviewMedias.length) {
				const reviewWithMedia = review.reviewMedias.map(
					(item: any) => ({
						...review,
						...item,
					}),
				);

				reviewMediaData = [...reviewMediaData, ...reviewWithMedia];
			}
		});

		return reviewMediaData;
	}, [reviews]);

	const trackEventWithRanking = useCallback(
		(eventName: string, ranking: number) => {
			trackEvent({
				eventName,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
				'Tab State':
					activeSection === 'gallery'
						? 'HO Gallery'
						: 'Guest Snapshots',
			});
		},
		[activeSection],
	);

	const mediaForReviews = useMemo(
		() => getMediaForReviews(),
		[getMediaForReviews],
	);

	const handlePreviewClick = useCallback(
		(index: number) => {
			const randomArr = getRandomObjectsBetweenIndices(
				Math.min(activeIndex, index),
				Math.max(activeIndex, index),
				imageList,
			);

			setImageData([...randomArr, imageList[index]]);

			overlayRef.current.getAlert(randomArr.length, index > activeIndex);

			setActiveIndex(index);
			setJumpToIndex(index);
		},
		[activeIndex, imageList],
	);

	const onAnimationEnd = useCallback(() => {
		if (animationState === 'exit' && onClose) {
			onClose();
		}
	}, [animationState, onClose]);

	const handleTabClick = useCallback(
		(tabState: string) => {
			trackEvent({
				eventName: SELECT_PAGE.IMAGE_GALLERY_TAB_SWITCHED,
				'Tab State':
					tabState === TAB_STATES.GALLERY
						? 'HO Gallery'
						: 'Guest Snapshots',
			});

			setActiveSection(tabState);

			setImageList(
				tabState === TAB_STATES.GALLERY
					? imageUploads
					: getMediaForReviews(),
			);
		},
		[getMediaForReviews, imageUploads],
	);

	return {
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
		setJumpToIndex,
		setActiveIndex,
		setAnimationState,
		setSlideDimensions,
		getMediaForReviews,
		trackEventWithRanking,
		mediaForReviews,
		handlePreviewClick,
		onAnimationEnd,
		handleTabClick,
	};
};
