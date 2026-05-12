import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';

import HelmetUtilities from 'Utils/helmetUtils';
import {
	checkSearchListResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ProductSection = dynamic(
	() => import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(
	() => import('Containers/common/noSearchResultFound'),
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

const SearchedQueryContainer = styled.div`
	${getRemValuesForStyling({
		'margin-left': 24,
		'margin-bottom': 24,
	})}
`;

const SearchedQueryTranslated = styled.article`
	display: inline;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY_DS.G2};
`;

const SearchedQuery = styled.article`
	display: inline;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.GREY_DS.G2};
`;

type Props = {
	query?: any;
	cityCode?: any;
	cityBasedSearchResults?: any;
	worldWideSearchResults?: any;
	onMountDispatch?: (...args: any[]) => any;
	onAddWorldWideProduct?: (...args: any[]) => any;
	showMorePressed?: any;
	onUrlChange?: (...args: any[]) => any;
	citiesMap?: any;
	cities?: any;
	isFetchingCityBasedResults?: any;
	isFetchingWorldWideResults?: any;
	helmetFunctions?: any;
	params?: any;
};

type SearchListPageInnerProps = Props & {
	intl: TIntlAdapter;
};

type State = any;

class SearchListPageElementsInner extends React.Component<
	SearchListPageInnerProps,
	State
> {
	state = {
		resultFound: false,
	};

	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch({ query, cityCode });
	};

	UNSAFE_componentWillUpdate(nextProps: any) {
		const { cityCode, query, onUrlChange } = this.props;
		if (nextProps.cityCode !== cityCode || nextProps.query !== query) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onUrlChange({
				nextCityCode: nextProps.cityCode,
				nextQuery: nextProps.query,
			});
		}
	}

	componentDidUpdate(prevProps: Props) {
		const {
			query,
			onAddWorldWideProduct,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityBasedSearchResults,
			worldWideSearchResults,
			cityCode,
		} = this.props;
		if (
			prevProps.isFetchingCityBasedResults &&
			!isFetchingCityBasedResults &&
			!hasSearchResults(worldWideSearchResults)
		) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onAddWorldWideProduct({ query });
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
			query,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
			cities,
			showMorePressed,
			intl,
			helmetFunctions,
			params: { lang = 'en' },
		} = this.props;
		const { resultFound } = this.state;
		const cityMap = cities ?? {};

		const isFetching =
			!resultFound &&
			(isFetchingCityBasedResults || isFetchingWorldWideResults);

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
				<SearchedQueryContainer>
					<SearchedQueryTranslated>
						{intl.t('SEARCH_LIST_PAGE.SHOWING_RESULTS')}{' '}
					</SearchedQueryTranslated>
					<SearchedQuery>{query}</SearchedQuery>
				</SearchedQueryContainer>
				<Conditional if={hasCityBasedSearchResults}>
					<ProductSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						query={query}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isFetchingCityBasedResults}
					/>
				</Conditional>

				<Conditional if={hasWorldWideSearchResults}>
					<ProductSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						query={query}
						citiesMap={cityMap}
						lang={lang}
						isFetching={isFetchingWorldWideResults}
					/>
				</Conditional>
			</SearchPageWrapper>
		);
	}
}

const SearchListPageElements = (props: Props) => {
	const intl = useIntlAdapter();
	return <SearchListPageElementsInner {...props} intl={intl} />;
};

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = withZustandStore(
	connectSearchListPage(SearchListPageElements),
	{
		selector: state => ({
			currentCityCode: getZCurrentCityCode(state),
			cities: getZCitiesMap(state),
			loadCityDetail: state.loadCityDetail,
		}),
	},
);

export default SearchListPage;
