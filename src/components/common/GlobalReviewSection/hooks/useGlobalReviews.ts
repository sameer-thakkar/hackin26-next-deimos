import { useCallback, useMemo } from 'react';
import { shallow } from 'zustand/shallow';
import { generateGlobalReviewKey } from 'Zustand/slices/reviewList/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { toEspeonReview } from '@headout/espeon/utils/reviews';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getReviewCardStrings } from 'Utils/reviewUtils';
import { getCurrentLanguageCode, isBot } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEFAULT_LANG, GLOBAL_REVIEWS_FETCH_COUNT } from 'Constants/constants';

export const useGlobalReviews = () => {
	const intl = useIntlAdapter();
	const langCode = useAppSelector(getCurrentLanguageCode);
	const lang = getSupportedLanguage(langCode);
	const isBotRequest = useAppSelector(isBot);

	const loadGlobalReviews = useZStore(state => state.loadGlobalReviews);

	const normalizedLang = (lang ?? DEFAULT_LANG).toUpperCase();
	const reviewListKey = useMemo(
		() => generateGlobalReviewKey(normalizedLang),
		[normalizedLang],
	);

	const reviews = useZStore(
		state =>
			(state.reviewList[reviewListKey] ?? [])
				.map(id => state.reviews[id])
				.filter(Boolean)
				.map(toEspeonReview),
		shallow,
	);

	const dataLoaded = useZStore(
		state => state.reviewsDataLoaded[reviewListKey] ?? false,
	);

	const shouldFetch = !dataLoaded;

	const reviewsWithMedia = useMemo(
		() => reviews.filter(review => (review?.reviewMedias?.length ?? 0) > 0),
		[reviews],
	);

	const fetcher = useCallback(async () => {
		await loadGlobalReviews(normalizedLang, GLOBAL_REVIEWS_FETCH_COUNT);
	}, [loadGlobalReviews, normalizedLang]);

	const { loading: fetchLoading } = useFetchQuery(
		[lang, reviewListKey],
		fetcher,
		{
			enabled: !!lang && !isBotRequest && shouldFetch,
		},
	);

	const isLoadingReviews = fetchLoading && shouldFetch;

	const reviewStrings = useMemo(
		() => getReviewCardStrings(intl),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[lang, intl],
	);

	return {
		lang,
		reviews,
		reviewsWithMedia,
		isLoadingReviews,
		reviewStrings,
	};
};
