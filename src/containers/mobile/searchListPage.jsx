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

const ProductSection = dynamic(() =>
	import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(() =>
	import('Containers/common/noSearchResultFound'),
);

class SearchListPageElements extends React.Component {
	state = {
		resultFound: false,
	};
	static propTypes = {
		query: PropTypes.string,
		cityCode: PropTypes.string,
		cityBasedSearchResults: PropTypes.object,
		worldWideSearchResults: PropTypes.object,
		onMountDispatch: PropTypes.func,
		onAddWorldWideProduct: PropTypes.func,
		showMorePressed: PropTypes.func,
		onUrlChange: PropTypes.func,
		citiesMap: PropTypes.object,
		isFetchingCityBasedResults: PropTypes.bool,
		isFetchingWorldWideResults: PropTypes.bool,
	};

	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		onMountDispatch({ query, cityCode });
	};

	UNSAFE_componentWillUpdate(nextProps) {
		const { cityCode, query, onUrlChange } = this.props;
		if (nextProps.cityCode !== cityCode || nextProps.query !== query) {
			onUrlChange({
				nextCityCode: nextProps.cityCode,
				nextQuery: nextProps.query,
			});
		}
	}

	componentDidUpdate(prevProps) {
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
			helmetFunctions,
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
						query={query}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						citiesMap={citiesMap}
						lang={lang}
						isFetching={isFetchingCityBasedResults}
					/>
				</Conditional>
				<Conditional if={!!worldWideSearchResults}>
					<ProductSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						query={query}
						citiesMap={citiesMap}
						lang={lang}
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
