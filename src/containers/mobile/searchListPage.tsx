import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';

import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import SearchHeader from 'Components/mobile/searchHeader';

import HelmetUtilities from 'Utils/helmetUtils';
import {
	checkSearchListResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';

const ProductSection = dynamic(
	() => import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(
	() => import('Containers/common/noSearchResultFound'),
);

type Props = {
	query?: string;
	cityCode?: string;
	cityBasedSearchResults?: any;
	worldWideSearchResults?: any;
	onMountDispatch?: (...args: any[]) => any;
	onAddWorldWideProduct?: (...args: any[]) => any;
	showMorePressed?: (...args: any[]) => any;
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
			citiesMap,
			showMorePressed,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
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
				<SearchHeader searched={query} />

				<Conditional if={!!cityBasedSearchResults}>
					<ProductSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						query={query}
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						cityCode={cityCode}
						// @ts-expect-error TS(2322): Type '((...args: any[]) => any) | undefined' is no... Remove this comment to see the full error message
						showMorePressed={showMorePressed}
						citiesMap={citiesMap}
						lang={lang}
						// @ts-expect-error TS(2322): Type 'boolean | undefined' is not assignable to ty... Remove this comment to see the full error message
						isFetching={isFetchingCityBasedResults}
					/>
				</Conditional>

				<Conditional if={!!worldWideSearchResults}>
					<ProductSection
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
