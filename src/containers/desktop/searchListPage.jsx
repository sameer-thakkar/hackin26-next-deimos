import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchCardGrid from 'Components/desktop/searchCardGrid';
import SearchCategoryCardList from 'Components/desktop/searchCategoryCardList';
import WishlistModal from 'Components/desktop/wishlistModal';
import DangerousHTML from 'Components/common/dangerousHTML';
import PageLoader from 'Components/common/pageLoader';
import { strings } from 'Constants/strings';
import { getCityDisplayName } from 'Utils/cityUtils';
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
import { NotfoundSvg } from 'Assets/svg/alert';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const SearchedQueryHeading = styled.div`
	display: flex;
	flex-direction: row;
	width: 120em;
	margin: 2.4em auto 0 auto;
	h2 {
		font-size: 2.4em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['88']};
		line-height: 1.3333333333em;

		&.bold-text {
			color: ${colors.GREY['44']};
		}
	}
`;

class SearchListPageElements extends React.Component {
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
		return <NotfoundSvg />;
	}

	getProductAndCollectionSection = (searchResults, isCityBasedSearch) => {
		const {
			params: { lang = 'en' },
			query,
			cityCode,
			citiesMap,
			showMorePressed,
		} = this.props;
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
		const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
		const collectionsSearchResultHeading = `<span>${
			isCityBasedSearch
				? `${strings.formatString(
						strings.COLLECTIONS_IN,
						'',
				  )}<b>${cityDisplayName}</b>`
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
							lang={lang}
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
									totalResults - totalUnavailableResults &&
								nextPageUrl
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
					<div className='search-no-results'>
						{this.getLocationSvg()}
					</div>
				</div>
			</div>
		);
	};

	render() {
		const {
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
			helmetFunctions,
			query,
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
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={query}>
					<SearchedQueryHeading>
						<LH2>{strings.SEARCH_LIST_PAGE.SHOWING_RESULTS}</LH2>
						<LH2 className='bold-text'>&nbsp;{query}</LH2>
					</SearchedQueryHeading>
				</Conditional>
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

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = connectSearchListPage(SearchListPageElements);

export default SearchListPage;
