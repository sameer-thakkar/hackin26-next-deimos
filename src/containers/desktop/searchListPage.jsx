import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import EmbedSVG from 'Components/core/common/embedSVG';
import SearchCardGrid from 'Components/desktop/searchCardGrid';
import SearchCategoryCardList from 'Components/desktop/searchCategoryCardList';
import WishlistModal from 'Components/desktop/wishlistModal';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import PageLoader from 'Components/core/common/pageLoader';
import { strings } from 'Constants/strings';
import CityUtils from 'Utils/cityUtils';
import {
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

class SearchListPageElements extends React.PureComponent {
	static propTypes = {
		query: PropTypes.string,
		cityCode: PropTypes.string,
		cityBasedSearchResults: PropTypes.object,
		worldWideSearchResults: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		showMorePressed: PropTypes.func.isRequired,
		onAddWorldWideProduct: PropTypes.func.isRequired,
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

	getLocationSvg() {
		return <EmbedSVG path={this.locationSVG} symbolID='notfound' />;
	}

	getProductAndCollectionSection = (searchResults, isCityBasedSearch) => {
		const { query, cityCode, citiesMap, showMorePressed } = this.props;
		if (!hasAvailableSearchResults(searchResults)) {
			return null;
		}
		const {
			products: { hits: productHits, tHits: totalResults, nextPageUrl },
			collections: { hits: collectionHits },
		} = searchResults;
		const filteredProductHits = filterSearchResults(productHits);
		const filteredCollectionHits = filterSearchResults(collectionHits);
		const totalUnavailableResults = getTotalUnavailableResults(productHits);
		const cityDisplayName = CityUtils.getCityDisplayName(
			citiesMap,
			cityCode,
		);
		const collectionsSearchResultHeading = `<span>${
			isCityBasedSearch
				? `Collections in <b>${cityDisplayName}</b>`
				: strings.SEARCH_LIST_PAGE.WORLD_COLLECTION
		}</span>`;
		const productsSearchResultHeading = `<span>${
			isCityBasedSearch
				? `Experiences in <b>${cityDisplayName}</b>`
				: strings.SEARCH_LIST_PAGE.WORLD_EXPERIENCES
		}</span>`;
		return (
			<div className='search-page-wrapper'>
				{filteredCollectionHits.size > 0 ? (
					<div className='products-search-results'>
						<DangerousHTML
							className={'search-count-display'}
							html={`${collectionsSearchResultHeading.replace(
								/\r\n/g,
								'<br>',
							)}`}
						/>
						<SearchCategoryCardList
							categories={filteredCollectionHits.toArray()}
						/>
					</div>
				) : null}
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
					<div className='search-no-results'>
						{this.getLocationSvg()}
					</div>
				</div>
			</div>
		);
	};

	locationSVG = require('../../../static/svg/alert.svg');

	render() {
		const {
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
		} = this.props;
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
				<WishlistModal />
			</div>
		);
	}
}

const asSearchServerPage = asDesktopServerPage({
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
