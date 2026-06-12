import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { SEARCH_GRID_PRODUCTS_INITIAL_LIMIT } from 'Zustand/slices/searchResults';

import { Box } from '@headout/eevee';
import { ProductCardGrid } from '@headout/espeon/components/ProductCardGrid';

import { NoSearchResults } from 'Containers/common/searchPageV2/components/NoSearchResults';
import {
	FILTER_ID_CITIES,
	QA_PREFIX_SRP_GRID,
	SHOW_MORE_SCROLL_OFFSET_DESKTOP,
	SHOW_MORE_SCROLL_OFFSET_MOBILE,
	SRP_GRID_HEADER_HEIGHT_DESKTOP,
	SRP_GRID_HEADER_HEIGHT_MOBILE,
	SRP_MIN_PRODUCTS_FOR_FILTER_BAR,
	SRP_ZONE,
} from 'Containers/common/searchPageV2/constants';
import { useSearchV2Analytics } from 'Containers/common/searchPageV2/hooks';
import type { TSearchProductGridZoneProps } from 'Containers/common/searchPageV2/types';
import {
	buildSearchFilters,
	getSelectedCityCodesFromFilterItems,
	getSelectedSubcategoryIdsFromFilterItems,
	mapProductToGridItem,
} from 'Containers/common/searchPageV2/utils';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getIntlProductCardLabels } from 'Utils/productCardIntlUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DESKTOP_HEADER_CLASSNAME } from 'Constants/constants';

export const SearchProductGridZone = ({
	isMobile,
	query,
	contextCityCode,
	products,
	availableCityFilters,
	availableSubcategoryFilters,
	selectedCityCodes,
	selectedSubcategoryIds,
	setSelectedCityCodes,
	setSelectedSubcategoryIds,
	isLoading,
	hasMore,
	totalProducts,
	loadMore,
	searchMode,
}: TSearchProductGridZoneProps) => {
	const intl = useIntlAdapter();

	const {
		trackProductCardClicked,
		trackFilterPillClicked,
		trackOverallFilterApplied,
		trackShowMoreClicked,
	} = useSearchV2Analytics({ query, cityContext: contextCityCode });

	const lang = useSelector(getCurrentLanguageCode);
	const currenciesMap = useSelector(getCurrenciesMap);
	const currencyList = useMemo(
		() => (currenciesMap ? Object.values(currenciesMap) : []),
		[currenciesMap],
	);
	const isBotRequest = useSelector(isBot);
	const currentCurrency = useSelector(getCurrentCurrency);

	const productCardLabels = useMemo(
		() =>
			getIntlProductCardLabels(intl, {
				includePriceVariesByGroupSize: true,
			}),
		[intl],
	);

	const gridItems = useMemo(
		() =>
			products.map((p, index) =>
				mapProductToGridItem({
					product: p,
					index,
					currentCityCode: contextCityCode ?? '',
					isMobile,
					searchMode,
					onClick: (product, productIndex) =>
						trackProductCardClicked({
							product,
							index: productIndex,
							zone: SRP_ZONE.GRID,
						}),
					productCardType: 'mini',
				}),
			),
		// `currentCurrency` is in the dep array so price changes via the entity
		// store trigger a rebuild of gridItems.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[
			products,
			contextCityCode,
			isMobile,
			searchMode,
			currentCurrency,
			trackProductCardClicked,
		],
	);

	const filters = useMemo(
		() =>
			buildSearchFilters({
				availableCityFilters,
				availableSubcategoryFilters,
				selectedCityCodes,
				selectedSubcategoryIds,
				cityFilterTitle: intl.t('SEARCH_LIST_PAGE.CITY'),
				categoryFilterTitle: intl.t('CATEGORIES'),
			}),
		[
			availableCityFilters,
			availableSubcategoryFilters,
			selectedCityCodes,
			selectedSubcategoryIds,
			intl,
		],
	);

	const handleFilterChange = useCallback(
		(
			filterId: string,
			selectedItems: Parameters<
				NonNullable<
					React.ComponentProps<
						typeof ProductCardGrid
					>['onFilterChange']
				>
			>[1],
		) => {
			if (filterId === FILTER_ID_CITIES) {
				setSelectedCityCodes(
					getSelectedCityCodesFromFilterItems(selectedItems),
				);
			} else {
				setSelectedSubcategoryIds(
					getSelectedSubcategoryIdsFromFilterItems(selectedItems),
				);
			}
		},
		[setSelectedCityCodes, setSelectedSubcategoryIds],
	);

	const handleResetFilters = useCallback(() => {
		setSelectedCityCodes([]);
		setSelectedSubcategoryIds([]);
	}, [setSelectedCityCodes, setSelectedSubcategoryIds]);

	const [scrollToIndex, setScrollToIndex] = useState<number | undefined>(
		undefined,
	);
	const handleShowMore = useCallback(async () => {
		const previousCount = gridItems.length;
		trackShowMoreClicked({ offset: previousCount });
		await loadMore();
		setScrollToIndex(previousCount);
	}, [gridItems.length, loadMore, trackShowMoreClicked]);

	const [headerHeight, setHeaderHeight] = useState(
		isMobile
			? SRP_GRID_HEADER_HEIGHT_MOBILE
			: SRP_GRID_HEADER_HEIGHT_DESKTOP,
	);
	useEffect(() => {
		if (typeof document === 'undefined') return;
		const selector = isMobile
			? '.mobile-header'
			: `.${DESKTOP_HEADER_CLASSNAME}`;
		const measured = document
			.querySelector(selector)
			?.getBoundingClientRect().height;
		if (measured) setHeaderHeight(Math.round(measured));
	}, [isMobile]);

	const initialLoading = isLoading && gridItems.length === 0;
	const loadingMore = isLoading && gridItems.length > 0;

	const hasActiveFilters =
		selectedCityCodes.length > 0 || selectedSubcategoryIds.length > 0;

	const showFilterBar =
		hasActiveFilters || totalProducts >= SRP_MIN_PRODUCTS_FOR_FILTER_BAR;
	const visibleFilters = showFilterBar ? filters : [];

	const noResultsComponent = useMemo(
		() => <NoSearchResults onResetFilters={handleResetFilters} />,
		[handleResetFilters],
	);

	const wasLoadingRef = useRef(false);
	useEffect(() => {
		if (isLoading) {
			wasLoadingRef.current = true;
			return;
		}
		if (wasLoadingRef.current && gridItems.length === 0) {
			sendCoralogixLog({
				title: 'SRP No Results Shown',
				severity: 'INFO',
				methodName: 'SearchProductGridZone',
				metaData: {
					query,
					selectedCityCodes,
					selectedSubcategoryIds,
				},
			});
		}
		wasLoadingRef.current = false;
	}, [
		isLoading,
		gridItems.length,
		query,
		selectedCityCodes,
		selectedSubcategoryIds,
	]);

	const trackingContext = useMemo(
		() => ({
			onFilterPillClick: (
				filterId: string,
				item: {
					id: string | number;
					label: string;
					isSelected?: boolean;
				},
			) => trackFilterPillClicked({ filterId, item }),
			onFilterChange: (
				filterId: string,
				selectedItems: {
					id: string | number;
					label: string;
					isSelected?: boolean;
				}[],
			) => trackOverallFilterApplied({ filterId, selectedItems }),
		}),
		[trackFilterPillClicked, trackOverallFilterApplied],
	);

	const labels = useMemo(
		() => ({
			showMore: intl.t('SHOW_MORE'),
			sortBy: intl.t('SORT_BY'),
			filterCta: {
				apply: intl.t('APPLY'),
				reset: intl.t('RESET'),
			},
			productCard: productCardLabels,
		}),
		[lang],
	);

	return (
		<Box
			width='[100%]'
			{...(!visibleFilters?.length && {
				paddingTop: 'space.12',
			})}
		>
			<ProductCardGrid
				products={gridItems}
				isMobile={isMobile}
				isBot={isBotRequest}
				lang={lang}
				currencyList={currencyList}
				productCardVariant={{ consumer: 'mbGridLayoutProductCard' }}
				miniProductCardVariant={{
					consumer: 'gridLayoutMiniProductCard',
				}}
				filters={visibleFilters}
				onFilterChange={handleFilterChange}
				noResultsComponent={noResultsComponent}
				trackingContext={trackingContext}
				isLoading={initialLoading}
				loaderCount={SEARCH_GRID_PRODUCTS_INITIAL_LIMIT}
				scrollToFiltersOnFilterChange
				sticky={{ enabled: true, top: headerHeight }}
				showMore={{
					show: hasMore,
					loading: loadingMore,
					onClick: handleShowMore,
				}}
				scrollToIndex={scrollToIndex}
				scrollOffset={
					isMobile
						? SHOW_MORE_SCROLL_OFFSET_MOBILE
						: SHOW_MORE_SCROLL_OFFSET_DESKTOP
				}
				labels={labels}
				qaPrefix={QA_PREFIX_SRP_GRID}
			/>
		</Box>
	);
};
