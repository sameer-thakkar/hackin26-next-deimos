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
	() => import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(
	() => import('Containers/common/noSearchResultFound'),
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

type Props = {
	query?: string;
	cityCode?: string;
	cityBasedSearchResults?: any;
	worldWideSearchResults?: any;
	onMountDispatch?: (...args: any[]) => any;
	showMorePressed?: (...args: any[]) => any;
	onAddWorldWideProduct?: (...args: any[]) => any;
	onUrlChange?: (...args: any[]) => any;
	citiesMap?: any;
	cities?: any;
	isFetchingCityBasedResults?: boolean;
	isFetchingWorldWideResults?: boolean;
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
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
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
			cityCode,
			cities,
			showMorePressed,
			intl,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			query,
			// @ts-expect-error TS(2339): Property 'params' does not exist on type 'Readonly... Remove this comment to see the full error message
			params: { lang = 'en' },
		} = this.props;
		const { resultFound } = this.state;
		const cityMap = cities ?? {};

		const isFetchingCity = cityCode && !cityMap[cityCode];

		const isFetching =
			(!resultFound || isFetchingCity) &&
			(isFetchingCityBasedResults || isFetchingWorldWideResults);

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
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						cityCode={cityCode}
						// @ts-expect-error TS(2322): Type '((...args: any[]) => any) | undefined' is no... Remove this comment to see the full error message
						showMorePressed={showMorePressed}
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						query={query}
						citiesMap={cityMap}
						lang={lang}
						// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
						isFetching={isFetchingCityBasedResults}
					/>
				</Conditional>

				<Conditional if={!!worldWideSearchResults}>
					<ProductCollectionSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						cityCode={cityCode}
						// @ts-expect-error TS(2322): Type '((...args: any[]) => any) | undefined' is no... Remove this comment to see the full error message
						showMorePressed={showMorePressed}
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						query={query}
						citiesMap={cityMap}
						lang={lang}
						// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
						isFetching={isFetchingWorldWideResults}
					/>
				</Conditional>
			</div>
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
