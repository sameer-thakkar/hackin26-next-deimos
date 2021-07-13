import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchCardGrid from 'Components/mobile/searchCardGrid';
import SearchHeader from 'Components/mobile/searchHeader';
import DangerousHTML from 'Components/common/dangerousHTML';
import PageLoader from 'Components/common/pageLoader';
import { strings } from 'Constants/strings';
import {
	filterSearchResults,
	getTotalUnavailableResults,
	hasAvailableSearchResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';
import HelmetUtilities from 'Utils/helmetUtils';
import UniversalSearch from 'Containers/mobile/universalSearch';
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';

class SearchListPageElements extends React.Component {
	static propTypes = {
		query: PropTypes.string,
		cityCode: PropTypes.string,
		cityBasedSearchResults: PropTypes.object,
		worldWideSearchResults: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		onAddWorldWideProduct: PropTypes.func.isRequired,
		showMorePressed: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		citiesMap: PropTypes.object,
		isFetchingCityBasedResults: PropTypes.bool,
		isFetchingWorldWideResults: PropTypes.bool,
	};

	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		onMountDispatch({ query, cityCode });
	};

	componentWillUpdate(nextProps) {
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
			);
		}
	}

	getProductAndCollectionSection = (searchResults, isCityBasedSearch) => {
		const { query, cityCode, citiesMap, showMorePressed } = this.props;
		if (!hasAvailableSearchResults(searchResults)) {
			return null;
		}
		const {
			products: { hits: productHits, tHits: totalResults, nextPageUrl },
		} = searchResults;
		const filteredProductHits = filterSearchResults(productHits);
		const totalUnavailableResults = getTotalUnavailableResults(productHits);
		const cityDisplayName = citiesMap.getIn([cityCode, 'displayName']);
		const productsSearchResultHeading = `<span>${
			isCityBasedSearch
				? `Experiences in <b>${cityDisplayName}</b>`
				: strings.SEARCH_LIST_PAGE.WORLD_EXPERIENCES
		}</span>`;
		return (
			<div className='search-page-wrapper'>
				{filteredProductHits.size > 0 ? (
					<div className='products-search-results'>
						<DangerousHTML
							className={'search-count-display'}
							html={`${productsSearchResultHeading.replace(
								/\r\n/g,
								'<br>',
							)}`}
						/>
						<SearchCardGrid
							products={filteredProductHits}
							showCityName={cityCode === ''}
							showMoreText={strings.SEARCH_LIST_PAGE.SHOW_MORE}
							showShowMore={
								productHits.size <
								totalResults - totalUnavailableResults
							}
							showMoreClickCallback={() => {
								showMorePressed({
									query,
									cityCode,
									nextPageUrl,
									isWorldWideSearch: !isCityBasedSearch,
								});
							}}
						/>
					</div>
				) : null}
			</div>
		);
	};

	noResultsFound = () => {
		const {
			query,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
		} = this.props;
		if (
			isFetchingCityBasedResults ||
			isFetchingWorldWideResults ||
			hasAvailableSearchResults(cityBasedSearchResults) ||
			hasAvailableSearchResults(worldWideSearchResults)
		) {
			return null;
		}
		return (
			<div className='no-results-found'>
				<div className='products-search-results'>
					<div className='search-count-display'>
						<span>
							{strings.formatString(
								strings.SEARCH_LIST_PAGE.NOTHING_FOUND,
								<b>{query}</b>,
							)}
						</span>
					</div>
				</div>
			</div>
		);
	};

	render() {
		const {
			query,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
			helmetFunctions,
			location,
		} = this.props;
		const {
			query: { lang },
		} = location;
		if (!query) {
			return (
				<AlgoliaSearchContext.Consumer>
					{algoliaSearchIndexes => (
						<>
							<HelmetUtilities {...helmetFunctions} />
							<UniversalSearch
								{...algoliaSearchIndexes}
								lang={lang}
								location={location}
							/>
						</>
					)}
				</AlgoliaSearchContext.Consumer>
			);
		}
		if (
			!haveSearchResultsLoaded({
				cityBasedSearchResults,
				worldWideSearchResults,
				isFetchingCityBasedResults,
				isFetchingWorldWideResults,
				cityCode,
			})
		) {
			return <PageLoader />;
		}
		return (
			<div className='search-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<SearchHeader searched={query} />
				{hasSearchResults(cityBasedSearchResults) && cityCode
					? this.getProductAndCollectionSection(
							cityBasedSearchResults,
							true,
					  )
					: null}
				{hasSearchResults(worldWideSearchResults)
					? this.getProductAndCollectionSection(
							worldWideSearchResults,
							false,
					  )
					: null}
				{this.noResultsFound()}
			</div>
		);
	}
}

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = connectSearchListPage(SearchListPageElements);

export default SearchListPage;
