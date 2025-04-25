import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import cookies from 'nookies';

import type { EReviewRatingFilter } from '@headout/espeon/types';
import { EReviewSortType } from '@headout/espeon/types';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { fetchFilteredReviews } from 'Utils/reviewUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import type { TReviewMediasResponse } from 'ReduxTypes/review';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

import type { TUseReviewsProps } from '../types';

export const useReviews = ({
	id,
	initialReviews,
	initialShowCount = 3,
	ratingsSplit,
	product,
}: TUseReviewsProps) => {
	const [showCount, setShowCount] = useState(initialShowCount);
	const [numberOfTimesShowMoreClicked, setNumberOfTimesShowMoreClicked] =
		useState(0);
	const [reviews, setReviews] = useState<TReviewMediasResponse['items']>(
		initialReviews || [],
	);
	const [reviewRatingFilter, setReviewRatingFilter] =
		useState<EReviewRatingFilter | null>(null);
	const [reviewSortType, setReviewSortType] = useState<EReviewSortType>(
		EReviewSortType.MostRelevant,
	);
	const [hasMediaFilter, setHasMediaFilter] = useState<boolean>(false);
	const [offset, setOffset] = useState<number | null>(
		!initialReviews ? 0 : Math.max(5, initialReviews?.length || 0),
	);
	const [isFetching, setIsFetching] = useState(!initialReviews?.length);
	const [isExperimentTracked, setIsExperimentTracked] = useState(false);
	const [experimentVariant, setExperimentVariant] = useState<string | null>(
		null,
	);

	const language = useSelector(state => getCurrentLanguageCode(state));
	const cookie = cookies.get();
	const hsid = cookie['h-sid'];

	const ratingData: Record<number, number> = {
		5: 0,
		4: 0,
		3: 0,
		2: 0,
		1: 0,
		...ratingsSplit,
	};

	useEffect(() => {
		if (!hsid || hsid === HSID_DEFAULT_VALUE || isExperimentTracked) return;

		if (!isExperimentTracked) {
			setIsExperimentTracked(true);

			const ABTestingVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REVIEW_MEDIA_VISIBILITY,
				hsid,
				true,
			);

			setExperimentVariant(ABTestingVariant);
		}
	}, [hsid]);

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
			fetchReviews(withImages, rating, reviewSortType);
		},
		[fetchReviews, reviewSortType],
	);

	const handleSortChange = useCallback(
		(sortType: EReviewSortType) => {
			setOffset(0);
			setReviewSortType(sortType);
			fetchReviews(hasMediaFilter, reviewRatingFilter, sortType);
		},
		[fetchReviews, hasMediaFilter, reviewRatingFilter],
	);

	const resetFilters = useCallback(() => {
		setOffset(0);
		setReviewRatingFilter(null);
		setHasMediaFilter(false);
		setReviewSortType(EReviewSortType.MostRelevant);
		setShowCount(initialReviews?.length || 3);
		fetchReviews();
	}, [fetchReviews, initialReviews?.length]);

	return {
		showCount,
		numberOfTimesShowMoreClicked,
		reviews,
		reviewRatingFilter,
		reviewSortType,
		hasMediaFilter,
		offset,
		isFetching,
		experimentVariant,
		fetchReviews,
		onShowMoreClick,
		getProcessedReviews,
		handleFilterChange,
		handleSortChange,
		resetFilters,
		ratingData,
	};
};
