import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import type { EReviewRatingFilter } from '@headout/espeon/types';
import { EReviewSortType } from '@headout/espeon/types';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { fetchFilteredReviews } from 'Utils/reviewUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import type { TReviewMediasResponse } from 'ReduxTypes/review';

import type { TUseReviewsProps } from '../types';

export const useReviews = ({
	id,
	initialReviews,
	initialShowCount = 3,
	ratingsSplit,
	product,
	onReviewFilterChange,
	onReviewSortChange,
	onMediaFilterChange,
	onReviewsUpdate,
	initialMediaFilter = false,
	initialReviewSortType = EReviewSortType.MostRelevant,
	initialReviewRatingFilter = null,
}: TUseReviewsProps) => {
	const reduxState = useSelector(state => state);
	const [showCount, setShowCount] = useState(initialShowCount);
	const [numberOfTimesShowMoreClicked, setNumberOfTimesShowMoreClicked] =
		useState(0);
	const [reviews, setReviews] = useState<TReviewMediasResponse['items']>(
		initialReviews || [],
	);
	const [reviewRatingFilter, setReviewRatingFilter] =
		useState<EReviewRatingFilter | null>(initialReviewRatingFilter);
	const [reviewSortType, setReviewSortType] = useState<EReviewSortType>(
		initialReviewSortType!,
	);
	const [hasMediaFilter, setHasMediaFilter] =
		useState<boolean>(initialMediaFilter);
	const [offset, setOffset] = useState<number | null>(
		!initialReviews ? 0 : Math.max(5, initialReviews?.length || 0),
	);
	const [isFetching, setIsFetching] = useState(!initialReviews?.length);

	const language = useSelector(state => getCurrentLanguageCode(state));

	// Update parent component when reviews change
	useEffect(() => {
		onReviewsUpdate?.(reviews);
	}, [reviews, onReviewsUpdate]);

	const ratingData: Record<number, number> = {
		5: 0,
		4: 0,
		3: 0,
		2: 0,
		1: 0,
		...ratingsSplit,
	};

	const fetchReviews = useCallback(
		async (
			hasMediaFilter = false,
			reviewRatingFilter: EReviewRatingFilter | null = null,
			reviewSortType = EReviewSortType.MostRelevant,
			offset: number | null = 0,
		) => {
			try {
				if (offset === null) return;
				setIsFetching(true);
				const reviewsData = await fetchFilteredReviews({
					id,
					language,
					offset,
					reviewRatingFilter,
					reviewSortType,
					hasMediaFilter,
					state: reduxState,
				});

				setIsFetching(false);

				const {
					result: { reviews: receivedReviews },
				} = reviewsData ?? {};

				const { items: newReviews = [], nextOffset = null } =
					receivedReviews;

				const updatedReviews =
					offset === 0 ? newReviews : [...reviews, ...newReviews];

				setShowCount(updatedReviews.length);
				setReviews(updatedReviews);
				setOffset(nextOffset);

				// Call the callback to update parent component with current reviews
				onReviewsUpdate?.(updatedReviews);
			} catch (error) {
				setIsFetching(false);
				return;
			}
		},
		[reviews, id, language],
	);

	const onShowMoreClick = useCallback(() => {
		fetchReviews(
			hasMediaFilter,
			reviewRatingFilter,
			reviewSortType,
			offset,
		);
		trackEvent({
			eventName: 'Show More Reviews Clicked',
			...getExperiencePageEventCommonProperties(product),
			'Click Count': numberOfTimesShowMoreClicked + 1,
		});
		setNumberOfTimesShowMoreClicked(prev => prev + 1);
	}, [
		fetchReviews,
		hasMediaFilter,
		reviewRatingFilter,
		reviewSortType,
		offset,
		product,
		numberOfTimesShowMoreClicked,
	]);

	const getProcessedReviews = useCallback(
		(count = 3) => {
			return reviews.slice(0, count);
		},
		[reviews],
	);

	const handleFilterChange = useCallback(
		({
			rating,
			withImages,
		}: {
			rating: EReviewRatingFilter | null;
			withImages: boolean;
		}) => {
			setOffset(0);
			setReviewRatingFilter(rating);
			setHasMediaFilter(withImages);
			onReviewFilterChange?.(rating);
			onMediaFilterChange?.(withImages);
			fetchReviews(withImages, rating, reviewSortType);
		},
		[fetchReviews, reviewSortType],
	);

	const handleSortChange = useCallback(
		(sortType: EReviewSortType) => {
			setOffset(0);
			setReviewSortType(sortType);
			onReviewSortChange?.(sortType);
			fetchReviews(hasMediaFilter, reviewRatingFilter, sortType);
		},
		[fetchReviews, hasMediaFilter, reviewRatingFilter],
	);

	const resetFilters = useCallback(() => {
		setOffset(0);
		setReviewRatingFilter(null);
		setHasMediaFilter(false);
		setReviewSortType(EReviewSortType.MostRelevant);
		onReviewFilterChange?.(null);
		onReviewSortChange?.(null);
		onMediaFilterChange?.(false);
		setShowCount(initialReviews?.length || 3);
		setReviews(initialReviews || []);
		onReviewsUpdate?.(initialReviews || []);
		fetchReviews();
	}, [
		fetchReviews,
		initialReviews?.length,
		initialReviews,
		onReviewFilterChange,
		onReviewSortChange,
		onMediaFilterChange,
		onReviewsUpdate,
	]);

	return {
		showCount,
		numberOfTimesShowMoreClicked,
		reviews,
		reviewRatingFilter,
		reviewSortType,
		hasMediaFilter,
		offset,
		isFetching,
		fetchReviews,
		onShowMoreClick,
		getProcessedReviews,
		handleFilterChange,
		handleSortChange,
		resetFilters,
		ratingData,
	};
};
