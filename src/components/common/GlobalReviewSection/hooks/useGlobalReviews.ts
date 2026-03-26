import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';
import type { TReview } from '@headout/espeon/types';

import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getReviewCardStrings } from 'Utils/reviewUtils';
import { getCurrentLanguageCode, isBot } from 'Utils/stateUtils';

import {
	DEFAULT_LANG,
	GLOBAL_REVIEWS_FETCH_COUNT,
	GLOBAL_REVIEWS_KEY,
} from 'Constants/constants';

export const useGlobalReviews = () => {
	const lang = useSelector(getCurrentLanguageCode) as TSupportedLanguageCode;
	const isBotRequest = useSelector(isBot);

	const loadGlobalReviews = useZStore(state => state.loadGlobalReviews);
	const reviews = useZStore(
		state =>
			(state.reviewList[GLOBAL_REVIEWS_KEY] ?? [])
				.map(id => state.reviews[id])
				.filter(Boolean) as unknown as TReview[],
		shallow,
	);

	const reviewsWithMedia = useMemo(
		() => reviews.filter(review => (review?.reviewMedias?.length ?? 0) > 0),
		[reviews],
	);

	const fetcher = useCallback(
		() =>
			loadGlobalReviews(
				(lang ?? DEFAULT_LANG).toUpperCase(),
				GLOBAL_REVIEWS_FETCH_COUNT,
			),
		[loadGlobalReviews, lang],
	);

	const { loading: isLoadingReviews } = useFetchQuery([lang], fetcher, {
		enabled: !!lang && !isBotRequest,
	});

	const reviewStrings = useMemo(
		() => getReviewCardStrings(),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[lang],
	);

	return {
		lang,
		reviews,
		reviewsWithMedia,
		isLoadingReviews,
		reviewStrings,
	};
};
