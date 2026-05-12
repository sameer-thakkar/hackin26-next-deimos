import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import { trackEvent } from 'Utils/analytics';
import {
	getFilters,
	getStringifiedQueryFromObject,
	replacePageQuery,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { SORT_FILTER_KEYS, SORT_ORDER_KEY } from 'Constants/constants';

import { AVAILABLE_SORT_MODES } from './constants';
import type { TSortMode, TSortOrderProps } from './types';
import {
	applyModeToFilters,
	buildNextQuery,
	buildNextQueryObject,
	deriveInitialModeFromFilters,
	extractSortFiltersFromQuery,
	getDefaultMode,
	getSortModesList,
	normalizeQueryString,
} from './utils';

const MobileSortSheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "MobileSortSheet" */
			'Components/common/productListSortAndCount/components/sortOrder/components/mobileSortSheet'
		).then(m => m.MobileSortSheet),
	{ ssr: false },
);
const SortingDropdown = dynamic(() =>
	import(
		/* webpackChunkName: "SortingDropdown" */
		'Components/common/productListSortAndCount/components/sortOrder/components/sortingDropdown'
	).then(m => m.SortingDropdown),
);

type QueryFilters = Record<
	string,
	string | number | boolean | null | undefined
>;

export const SortOrder: FC<TSortOrderProps> = ({
	location,
	productIds = [],
	setPageSortingParams,
	onFetchProductList,
	cityCode,
	pageSortingParams,
	totalItems,
	isMobile = false,
	showRecommended = false,
	defaultSortMode = 'POPULARITY',
	isAutomatedProductRankings = true,
}) => {
	const intl = useIntlAdapter();
	// Filter available modes based on showRecommended prop, then adjust POPULARITY
	// order based on isAutomatedProductRankings (ASC when true, DESC when false)
	const availableModes = useMemo(() => {
		const filtered = showRecommended
			? AVAILABLE_SORT_MODES
			: Object.fromEntries(
					Object.entries(AVAILABLE_SORT_MODES).filter(
						([key]) => key !== 'RECOMMENDED',
					),
			  );
		return {
			...filtered,
			POPULARITY: {
				...filtered.POPULARITY,
				order: isAutomatedProductRankings
					? SORT_ORDER_KEY.ASC
					: SORT_ORDER_KEY.DESC,
			},
		};
	}, [showRecommended, isAutomatedProductRankings]);

	const [filters, setFilters] = useState<QueryFilters>(
		() => getFilters(location) as QueryFilters,
	);
	const [sheetOpen, setSheetOpen] = useState(false);

	// Use refs to avoid re-triggering useEffect when these props change
	const cityCodeRef = useRef(cityCode);
	const setPageSortingParamsRef = useRef(setPageSortingParams);
	const onFetchProductListRef = useRef(onFetchProductList);
	const pageSortingParamsRef = useRef(pageSortingParams);

	useEffect(() => {
		cityCodeRef.current = cityCode;
		setPageSortingParamsRef.current = setPageSortingParams;
		onFetchProductListRef.current = onFetchProductList;
		pageSortingParamsRef.current = pageSortingParams;
	}, [cityCode, setPageSortingParams, onFetchProductList, pageSortingParams]);

	const sortType =
		typeof filters['sort-type'] === 'string'
			? (filters['sort-type'] as string)
			: null;
	const sortOrder =
		typeof filters['sort-order'] === 'string'
			? (filters['sort-order'] as string)
			: null;

	// Find initial mode from URL params, default to specified defaultSortMode
	const getInitialMode = useCallback(
		(): TSortMode =>
			deriveInitialModeFromFilters(availableModes, sortType, sortOrder) ||
			getDefaultMode(availableModes, defaultSortMode),
		[sortType, sortOrder, availableModes, defaultSortMode],
	);

	const [selectedMode, setSelectedMode] = useState<TSortMode>(
		getInitialMode(),
	);

	const changeMode = useCallback(
		(newMode: TSortMode) => {
			if (selectedMode.value === newMode.value) return;
			const newFilters = applyModeToFilters(
				availableModes,
				filters,
				newMode.value,
			);
			setSelectedMode(newMode);
			setFilters(newFilters);
			// No replace here; let the filters effect write the full query
			// eslint-disable-next-line react-hooks/exhaustive-deps
		},
		[selectedMode, filters, availableModes],
	);

	const handleModeClick = useCallback(
		(newMode: TSortMode) => {
			if (selectedMode.value === newMode.value) return;
			trackModeChange(newMode.label);
			changeMode(newMode);
		},
		[selectedMode, changeMode],
	);

	useEffect(() => {
		const nextQuery = buildNextQuery(
			pageSortingParamsRef.current,
			filters,
			SORT_FILTER_KEYS,
		);
		// Guard: avoid redundant updates/fetches if nothing actually changed
		const currentNormalized = normalizeQueryString(
			pageSortingParamsRef.current,
		);
		const nextNormalized = normalizeQueryString(nextQuery);
		if (currentNormalized === nextNormalized) return;

		setPageSortingParamsRef.current(nextQuery);
		onFetchProductListRef.current({
			cityCode: cityCodeRef.current,
			queryParams: nextQuery,
			nextPageUrl: null,
		});

		// Also update the URL (shallow) with the complete merged query
		const nextQueryObj = buildNextQueryObject(
			pageSortingParamsRef.current,
			filters,
			SORT_FILTER_KEYS,
		);
		replacePageQuery(nextQueryObj, false, {});
	}, [filters]);

	// Sync filters with external changes to pageSortingParams (e.g., back/forward or other components)
	useEffect(() => {
		pageSortingParamsRef.current = pageSortingParams;
		const externalSortFilters =
			extractSortFiltersFromQuery(pageSortingParams);
		const currentNormalized = normalizeQueryString(
			getStringifiedQueryFromObject(
				filters as unknown as Record<string, unknown>,
			),
		);
		const nextNormalized = normalizeQueryString(
			getStringifiedQueryFromObject(
				Object.assign({}, filters, externalSortFilters) as Record<
					string,
					unknown
				>,
			),
		);
		if (currentNormalized !== nextNormalized) {
			setFilters(
				prev =>
					Object.assign(
						{},
						prev,
						externalSortFilters,
					) as QueryFilters,
			);
		}
		// Recompute selected mode when URL sort changes
		const mode =
			deriveInitialModeFromFilters(
				availableModes,
				externalSortFilters['sort-type'] || null,
				externalSortFilters['sort-order'] || null,
			) || getDefaultMode(availableModes, defaultSortMode);

		if (selectedMode.value !== mode.value) {
			setSelectedMode(mode);
		}
	}, [pageSortingParams, availableModes, defaultSortMode]);

	const trackModeChange = useCallback(
		(sortLabel: string) => {
			const sortModeLabelKeys = [
				'CP_PICKED_FOR_YOU',
				'CP_SORT_POPULARITY',
				'CP_PRICE_LOW_HIGH',
				'CP_PRICE_HIGH_LOW',
			] as const;
			const sortType = sortModeLabelKeys.includes(
				sortLabel as (typeof sortModeLabelKeys)[number],
			)
				? intl.t(sortLabel as (typeof sortModeLabelKeys)[number])
				: sortLabel;
			trackEvent({
				eventName: ANALYTICS_EVENTS.CATEGORY_SORTED,
				sortType,
				productList: productIds,
			});
		},
		[intl, productIds],
	);

	// Don't render if there's only one item or less
	if (totalItems <= 1) return null;

	const sortModesList = getSortModesList(availableModes);

	// Use MobileSortSheet for mobile, SortingDropdown for desktop
	if (isMobile) {
		return (
			<MobileSortSheet
				open={sheetOpen}
				setOpen={setSheetOpen}
				sortModesList={sortModesList}
				selectedMode={selectedMode}
				onModeClick={handleModeClick}
				title={intl.t('CPF_SORT_BY')}
				triggerLabel={intl.t('CPF_SORT_BY')}
			/>
		);
	}

	return (
		<SortingDropdown
			sortModesList={sortModesList}
			selectedMode={selectedMode}
			onModeClick={handleModeClick}
			triggerLabel={intl.t('CPF_SORT_BY')}
			isMobile={isMobile}
		/>
	);
};

SortOrder.displayName = 'SortOrder';
