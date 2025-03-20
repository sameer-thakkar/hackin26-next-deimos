import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import { getRandomObjectsBetweenIndices } from 'Utils/arrayUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';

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
	onClose?: () => void;
	onOpen?: () => void;
	reviews: Review[];
	onActiveIndexChange?: (index: number) => void;
};

export const TAB_STATES = {
	GALLERY: 'gallery',
	REVIEWS: 'reviews',
} as const;

export const usePhotoGallery = ({
	imageUploads,
	onClose,
	onOpen,
	reviews,
	onActiveIndexChange,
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

	const ref = useRef<TSwiperRefActions>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const activeElementRef = useRef<HTMLDivElement>(null);
	const overlayRef = useRef<any>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		setActiveIndex(0);
		setJumpToIndex(0);
	}, [activeSection]);

	useEffect(() => {
		const animationTimeout = setTimeout(() => {
			setAnimationState('enter');
		}, 400);

		onOpen?.();

		return () => clearTimeout(animationTimeout);
	}, []);

	useEffect(() => {
		if (ref.current) {
			ref.current.scrollToSlide?.(activeIndex);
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
		onActiveIndexChange?.(jumpToIndex);
	}, [jumpToIndex]);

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

			overlayRef.current?.getAlert(randomArr.length, index > activeIndex);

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
		mediaForReviews,
		handlePreviewClick,
		onAnimationEnd,
		handleTabClick,
	};
};
