import { getCityByCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box, Text } from '@headout/eevee';

import NoSearchResultFound from 'Containers/common/noSearchResultFound';
import {
	SearchCollectionsCarouselZone,
	SearchProductCarouselZone,
	SearchProductGridZone,
} from 'Containers/common/searchPageV2/components';
import type { TSearchPageV2Props } from 'Containers/common/searchPageV2/types';
import DesktopError from 'Containers/desktop/error';
import MobileError from 'Containers/mobile/error';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { PrefilledSearchBar } from 'Components/common/prefilledSearchBar';

import { useSearch } from 'Hooks/useSearch';
import { normalizeContextCityCode } from 'Hooks/useSearch/utils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { searchPageV2Styles } from './styles';

export const SearchPageV2 = (props: TSearchPageV2Props) => {
	const { params, isMobile, helmetFunctions } = props;
	const query = params?.q ?? '';
	const contextCityCode = normalizeContextCityCode(params?.c);
	const intl = useIntlAdapter();

	const {
		searchGridProducts,
		isLoadingSearchGridProducts,
		isSearchGridProductsLoaded,
		loadMoreSearchGridProducts,
		hasMoreSearchGridProducts,
		searchGridTotal,
		searchCarouselProducts,
		isLoadingSearchCarouselProducts,
		isSearchCarouselProductsLoaded,
		searchCollections,
		isLoadingSearchCollections,
		isSearchCollectionsLoaded,
		availableCityFilters,
		availableSubcategoryFilters,
		selectedCityCodes,
		selectedSubcategoryIds,
		setSelectedCityCodes,
		setSelectedSubcategoryIds,
		searchMode,
		hasError,
	} = useSearch({ query, contextCityCode });

	const cityDisplayName = useZStore(state =>
		contextCityCode
			? getCityByCode(state, contextCityCode)?.displayName
			: undefined,
	);

	if (hasError) {
		return isMobile ? <MobileError /> : <DesktopError />;
	}

	if (searchMode === null) {
		return <BrandLoader isLoading />;
	}

	const allLoaded =
		isSearchGridProductsLoaded &&
		isSearchCollectionsLoaded &&
		(searchMode === 'worldwide' || isSearchCarouselProductsLoaded);
	const allEmpty =
		searchGridProducts.length === 0 &&
		searchCarouselProducts.length === 0 &&
		searchCollections.length === 0;
	if (allLoaded && allEmpty) {
		return <NoSearchResultFound helmetFunctions={helmetFunctions} />;
	}

	const headingText =
		contextCityCode && searchMode === 'city' && cityDisplayName
			? intl.t('SEARCH_LIST_PAGE.SHOWING_TOP_RESULTS_IN_CITY', {
					city: cityDisplayName,
			  })
			: intl.t('SEARCH_LIST_PAGE.SHOWING_TOP_RESULTS');

	const showCarouselZone =
		isLoadingSearchCarouselProducts || searchCarouselProducts.length > 0;
	const showCollectionsZone =
		isLoadingSearchCollections || searchCollections.length > 0;

	const styles = searchPageV2Styles();

	return (
		<Box className={styles.root}>
			<Conditional if={isMobile}>
				<Box className={styles.prefilledBar}>
					<PrefilledSearchBar query={query} />
				</Box>
			</Conditional>
			<Text as='h1' className={styles.heading}>
				{headingText}
			</Text>
			<Box className={styles.sections}>
				<SearchProductGridZone
					isMobile={isMobile}
					query={query}
					contextCityCode={contextCityCode}
					products={searchGridProducts}
					availableCityFilters={availableCityFilters}
					availableSubcategoryFilters={availableSubcategoryFilters}
					selectedCityCodes={selectedCityCodes}
					selectedSubcategoryIds={selectedSubcategoryIds}
					setSelectedCityCodes={setSelectedCityCodes}
					setSelectedSubcategoryIds={setSelectedSubcategoryIds}
					isLoading={isLoadingSearchGridProducts}
					hasMore={hasMoreSearchGridProducts}
					totalProducts={searchGridTotal}
					loadMore={loadMoreSearchGridProducts}
					searchMode={searchMode}
				/>
				<Conditional if={showCarouselZone}>
					<Box className={styles.zone}>
						<SearchProductCarouselZone
							isMobile={isMobile}
							query={query}
							contextCityCode={contextCityCode}
							cityDisplayName={cityDisplayName}
							products={searchCarouselProducts}
							isLoading={isLoadingSearchCarouselProducts}
						/>
					</Box>
				</Conditional>
				<Conditional if={showCollectionsZone}>
					<Box className={styles.zone}>
						<SearchCollectionsCarouselZone
							isMobile={isMobile}
							query={query}
							contextCityCode={contextCityCode}
							collections={searchCollections}
							isLoading={isLoadingSearchCollections}
						/>
					</Box>
				</Conditional>
			</Box>
		</Box>
	);
};
