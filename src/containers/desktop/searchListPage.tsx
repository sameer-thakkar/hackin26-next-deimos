
import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import PageLoader from 'Components/common/pageLoader';

import HelmetUtilities from 'Utils/helmetUtils';
import {
	checkSearchListResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ProductCollectionSection = dynamic(
	() => import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(
	() => import('Containers/common/noSearchResultFound'),
);

const SearchedQueryHeading = styled.div`
	width: 120rem;
	margin: 2.4rem auto 0;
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
	isFetchingCityBasedResults?: boolean;
	isFetchingWorldWideResults?: boolean;
};

type State = any;

class SearchListPageElements extends React.Component<Props, State> {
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
			citiesMap,
			showMorePressed,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			query,
			// @ts-expect-error TS(2339): Property 'params' does not exist on type 'Readonly... Remove this comment to see the full error message
			params: { lang = 'en' },
		} = this.props;
		const { resultFound } = this.state;

		const isFetching =
			!resultFound &&
			(isFetchingCityBasedResults || isFetchingWorldWideResults);

		if (isFetching) return <PageLoader />;

		if (!resultFound)
			return (
				<NoSearchResultFound
					helmetFunctions={helmetFunctions}
					query={query}
				/>
			);

		return (
			<div className='search-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />

				<Conditional if={query}>
					<SearchedQueryHeading>
						<LH2>
							{strings.SEARCH_LIST_PAGE.SHOWING_RESULTS}{' '}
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
						citiesMap={citiesMap}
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
						citiesMap={citiesMap}
						lang={lang}
						// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
						isFetching={isFetchingWorldWideResults}
					/>
				</Conditional>
			</div>
		);
	}
}

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = connectSearchListPage(SearchListPageElements);

export default SearchListPage;
