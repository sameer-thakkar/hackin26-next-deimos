import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import SearchCardGrid from 'Components/mobile/searchCardGrid';
import SearchHeader from 'Components/mobile/searchHeader';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import PageLoader from 'Components/core/common/pageLoader';
import { strings } from 'Constants/strings';
import {
	backClick,
	fetchData,
	filterSearchResults,
	getTotalUnavailableResults,
	hasAvailableSearchResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	isNoIndex,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
	sendSearchPageViewEvent,
} from 'Utils/searchListPage';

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
		sendSearchPageViewEvent();
	};

	componentWillUpdate(nextProps) {
		const { cityCode, query, onUrlChange } = this.props;
		if (nextProps.cityCode !== cityCode || nextProps.query !== query) {
			onUrlChange({
				nextCityCode: nextProps.cityCode,
				nextQuery: nextProps.query,
			});
			sendSearchPageViewEvent();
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
							Nothing found for <b>{query}</b>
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
		} = this.props;
		if (!query) {
			return (
				<div className='search-page-wrapper'>
					<SearchHeader searched={query} backClick={backClick} />
					<div className='no-results-found'>
						<div className='products-search-results'>
							<div className='search-count-display'>
								<span>Type something and enter to search!</span>
							</div>
						</div>
					</div>
				</div>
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
				<SearchHeader searched={query} backClick={backClick} />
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

const asSearchServerPage = asMobileServerPage({
	isNoIndex,
	preRender: fetchData,
});

const connectSearchListPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);

const SearchListPage = asSearchServerPage(
	connectSearchListPage(SearchListPageElements),
);

export default SearchListPage;
