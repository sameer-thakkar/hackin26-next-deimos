import React, { Component, useMemo } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { token } from '@headout/pixie/tokens';

import type {
	TProductSectionShowMoreArgs,
	TSearchListPageProps,
	TSearchListZState,
} from 'Containers/common/searchListPage/types';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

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
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import TYPE_LABELS from 'Static/typography/labels';

const ProductCollectionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "search-list-page-desktop-product-collection-section" */ 'Containers/common/productCollectionSection'
		),
);
const NoSearchResultFound = dynamic(
	() =>
		import(
			/* webpackChunkName: "search-list-page-desktop-no-search-result-found" */ 'Containers/common/noSearchResultFound'
		),
);

const SearchedQueryHeading = styled.div`
	width: 75rem;
	margin: 1.5rem auto 1rem;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${token('colors.semantic.text.grey.1')};
		span.bold-text {
			font-size: inherit;
			font-weight: 500;
		}
	}
`;

type TProps = TSearchListPageProps;

type TSearchListPageInnerProps = TProps & {
	intl: TIntlAdapter;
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
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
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
			);
		}
	}

	render() {
		const {
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			zState: { cities },
			intl,
			helmetFunctions,
			query,
			cityCode = '',
			params: { lang = 'en' } = {},
		} = this.props;
		const cityMap = cities ?? {};
		const searchQuery = query ?? '';
		const isCityBasedFetching = isFetchingCityBasedResults ?? false;
		const isWorldWideFetching = isFetchingWorldWideResults ?? false;

		const isFetchingCity = cityCode && !cityMap[cityCode];

		const hasResponseForCurrentQuery = cityCode
			? hasSearchResults(cityBasedSearchResults) &&
			  hasSearchResults(worldWideSearchResults)
			: hasSearchResults(worldWideSearchResults);

		const hasCityBasedSearchResults = !!(
			cityBasedSearchResults?.collections?.hits?.length ||
			cityBasedSearchResults?.products?.hits?.length
		);

		const resultFound =
			hasResponseForCurrentQuery &&
			checkSearchListResults(
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
			);

		const isFetching =
			!hasResponseForCurrentQuery ||
			isFetchingCity ||
			(!resultFound && (isCityBasedFetching || isWorldWideFetching));

		if (isFetching) return <BrandLoader isLoading />;

		if (!resultFound)
			return <NoSearchResultFound helmetFunctions={helmetFunctions} />;

		return (
			<div className='search-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />

				<Conditional if={query}>
					<SearchedQueryHeading>
						<LH2>
							{intl.t('SEARCH_LIST_PAGE.SHOWING_RESULTS')}{' '}
							<span className='bold-text'>{query}</span>{' '}
						</LH2>
					</SearchedQueryHeading>
				</Conditional>

				<Conditional if={!!hasCityBasedSearchResults}>
					<ProductCollectionSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						cityCode={cityCode}
						showMorePressed={this.handleShowMore}
						query={searchQuery}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isCityBasedFetching}
						hasCitySearchResults={true}
						hideCollectionSection={true}
						splitExperiences={true}
					/>
				</Conditional>

				<Conditional if={!!worldWideSearchResults}>
					<ProductCollectionSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						cityCode={cityCode}
						showMorePressed={this.handleShowMore}
						query={searchQuery}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isWorldWideFetching}
						hideCollectionSection={!hasCityBasedSearchResults}
						hasCitySearchResults={!!hasCityBasedSearchResults}
						splitExperiences={!hasCityBasedSearchResults}
					/>
				</Conditional>
			</div>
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
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getZCurrentCityCode);
	const cities = useZStore(getZCitiesMap);

	return (
		<ConnectedSearchListPage
			{...props}
			intl={intl}
			zState={{
				currentCityCode,
				cities,
			}}
		/>
	);
};

export default SearchListPage;
