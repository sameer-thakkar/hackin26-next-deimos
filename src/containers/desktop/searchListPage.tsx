import React, { Component } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import type {
	TProductSectionShowMoreArgs,
	TSearchListPageProps,
	TSearchListZState,
} from 'Containers/common/searchListPage/types';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import HelmetUtilities from 'Utils/helmetUtils';
import {
	checkSearchListResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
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
	margin: 1.5rem auto 0;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)}
		color: ${colors.GREY_DS.G2};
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

type TState = any;

class SearchListPageElementsInner extends Component<
	TSearchListPageInnerProps,
	TState
> {
	state = {
		resultFound: false,
	};

	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		onMountDispatch?.({ query: query ?? '', cityCode: cityCode ?? '' });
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
			onAddWorldWideProduct,
			onUrlChange,
			zState: { currentCityCode },
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
		} = this.props;
		const cityCode = currentCityCode ?? '';
		if (
			prevProps.zState?.currentCityCode !== currentCityCode ||
			prevProps.query !== query
		) {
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
			onAddWorldWideProduct?.({ query: query ?? '' });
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
		const { resultFound } = this.state;
		if (!resultFound) {
			const isResultFound = checkSearchListResults(
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
			);
			if (isResultFound) this.setState({ resultFound: isResultFound });
		}
	}

	render() {
		const {
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			zState: { currentCityCode, cities },
			intl,
			helmetFunctions,
			query,
			params: { lang = 'en' } = {},
		} = this.props;
		const { resultFound } = this.state;
		const cityMap = cities ?? {};
		const cityCode = currentCityCode ?? '';
		const searchQuery = query ?? '';
		const isCityBasedFetching = isFetchingCityBasedResults ?? false;
		const isWorldWideFetching = isFetchingWorldWideResults ?? false;

		const isFetchingCity = cityCode && !cityMap[cityCode];

		const isFetching =
			(!resultFound || isFetchingCity) &&
			(isCityBasedFetching || isWorldWideFetching);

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

				<Conditional if={!!cityBasedSearchResults}>
					<ProductCollectionSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						cityCode={cityCode}
						showMorePressed={this.handleShowMore}
						query={searchQuery}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isCityBasedFetching}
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
					/>
				</Conditional>
			</div>
		);
	}
}

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const ConnectedSearchListPage = connectSearchListPage(
	SearchListPageElementsInner,
);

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
