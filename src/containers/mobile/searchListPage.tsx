import React, { Component, useMemo } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box } from '@headout/eevee';

import type {
	TProductSectionShowMoreArgs,
	TSearchListPageProps,
	TSearchListZState,
} from 'Containers/common/searchListPage/types';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { PrefilledSearchBar } from 'Components/common/prefilledSearchBar';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	checkSearchListResults,
	getCurrentSearchQuery,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import colors from 'Static/typography/colors';

const ProductSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "search-list-page-mobile-product-collection-section" */ 'Containers/common/productCollectionSection'
		),
);
const NoSearchResultFound = dynamic(
	() =>
		import(
			/* webpackChunkName: "search-list-page-mobile-no-search-result-found" */ 'Containers/common/noSearchResultFound'
		),
);

const SearchPageWrapper = styled.div`
	background-color: ${colors.WHITE};
	& .search-page-wrapper {
		margin-top: 0;
	}

	${getRemValuesForStyling({
		'margin-top': 16,
		'padding-bottom': 50,
	})}
`;

type TProps = TSearchListPageProps;

type TSearchListPageInnerProps = TProps & {
	zState: TSearchListZState;
};

class SearchListPageElementsInner extends Component<TSearchListPageInnerProps> {
	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		onMountDispatch?.({
			query: query || getCurrentSearchQuery(),
			cityCode: cityCode ?? '',
		});
	};

	handleShowMore = ({
		query,
		cityCode,
		nextPageUrl,
		isWorldWideSearch,
	}: TProductSectionShowMoreArgs) => {
		this.props.showMorePressed?.({
			query,
			cityCode: cityCode ?? '',
			nextPageUrl,
			isWorldWideSearch,
		});
	};

	componentDidUpdate(prevProps: TProps) {
		const {
			query,
			cityCode = '',
			onAddWorldWideProduct,
			onUrlChange,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityBasedSearchResults,
			worldWideSearchResults,
		} = this.props;
		if (prevProps.cityCode !== cityCode || prevProps.query !== query) {
			onUrlChange?.({
				nextCityCode: cityCode,
				nextQuery: query ?? '',
			});
		}

		if (
			prevProps.isFetchingCityBasedResults &&
			!isFetchingCityBasedResults &&
			!hasSearchResults(worldWideSearchResults)
		) {
			const cityHasResults = !!(
				cityBasedSearchResults?.products?.hits?.length ||
				cityBasedSearchResults?.collections?.hits?.length
			);
			onAddWorldWideProduct?.({ query: query ?? '', cityHasResults });
		}
		if (
			haveSearchResultsLoaded({
				cityBasedSearchResults,
				worldWideSearchResults,
				isFetchingCityBasedResults,
				isFetchingWorldWideResults,
				cityCode,
			})
		) {
			sendAnalyticsSearchEvents(
				query,
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
				true,
			);
		}
	}

	render() {
		const {
			query,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			zState: { cities },
			helmetFunctions,
			cityCode = '',
			params: { lang = 'en' } = {},
		} = this.props;
		const cityMap = cities ?? {};
		const searchQuery = query ?? '';
		const isCityBasedFetching = isFetchingCityBasedResults ?? false;
		const isWorldWideFetching = isFetchingWorldWideResults ?? false;

		const hasResponseForCurrentQuery = cityCode
			? hasSearchResults(cityBasedSearchResults) &&
			  hasSearchResults(worldWideSearchResults)
			: hasSearchResults(worldWideSearchResults);

		const resultFound =
			hasResponseForCurrentQuery &&
			checkSearchListResults(
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
			);

		const isFetching =
			!hasResponseForCurrentQuery ||
			(!resultFound && (isCityBasedFetching || isWorldWideFetching));

		if (isFetching) return <BrandLoader isLoading />;

		if (!resultFound)
			return <NoSearchResultFound helmetFunctions={helmetFunctions} />;

		const hasCityBasedSearchResults = !!(
			cityBasedSearchResults?.collections?.hits?.length ||
			cityBasedSearchResults?.products?.hits?.length
		);

		const hasWorldWideSearchResults = !!(
			worldWideSearchResults?.collections?.hits?.length ||
			worldWideSearchResults?.products?.hits?.length
		);

		return (
			<SearchPageWrapper>
				<HelmetUtilities {...helmetFunctions} />
				<Box padding='[0 token(spacing.space.20)]'>
					<PrefilledSearchBar query={searchQuery} />
				</Box>
				<Conditional if={hasCityBasedSearchResults}>
					<ProductSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						query={searchQuery}
						cityCode={cityCode}
						showMorePressed={this.handleShowMore}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isCityBasedFetching}
						hasCitySearchResults={true}
						splitExperiences={true}
						hideCollectionSection={true}
					/>
				</Conditional>

				<Conditional if={hasWorldWideSearchResults}>
					<ProductSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						cityCode={cityCode}
						showMorePressed={this.handleShowMore}
						query={searchQuery}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isWorldWideFetching}
						hasCitySearchResults={hasCityBasedSearchResults}
						splitExperiences={!hasCityBasedSearchResults}
						hideCollectionSection={!hasCityBasedSearchResults}
					/>
				</Conditional>
			</SearchPageWrapper>
		);
	}
}

const ConnectedSearchListPage = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch, ownProps),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<SearchListPageElementsInner
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const SearchListPage = (props: TProps) => {
	const currentCityCode = useZStore(getZCurrentCityCode);
	const cities = useZStore(getZCitiesMap);

	return (
		<ConnectedSearchListPage
			{...props}
			zState={{
				currentCityCode,
				cities,
			}}
		/>
	);
};

export default SearchListPage;
