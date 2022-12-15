/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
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

/* Components/Containers */
import SearchCardGrid from 'Components/desktop/searchCardGrid';
import SearchCollectionCardList from 'Components/desktop/searchCategoryCardList';
import WishlistModal from 'Components/desktop/wishlistModal';
import DangerousHTML from 'Components/common/dangerousHTML';
import PageLoader from 'Components/common/pageLoader';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import { NoResultsSvg } from 'Assets/svg/alert';

/* Constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchedQueryHeading = styled.div`
	width: 120em;
	margin: 2.4em auto 0 auto;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)}
		color: ${colors.GREY_DS.G2};
		span.bold-text {
			font-size: inherit;
			font-weight: 500;
		}
	}
`;

const GoHomeButton = styled.button`
	padding: 1.2rem 8rem;
	width: 30rem;
	background: ${colors.PURPS};
	border-radius: 8px;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	transition: box-shadow 0.3s ease-in-out 0s;
	&:hover {
		box-shadow: rgb(128 0 255 / 30%) 0px 8px 15px;
	}
`;

const SearchListContainer = styled.div`
	width: 80em;
	margin: 2em auto 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	margin-top: 6.4rem;
	gap: 2.4rem;
`;

const CITY_COLLECTION = 'City Collection';
const CITY_EXPERIENCE = 'City Experience';
const WORLDWIDE_EXPERIENCE = 'Worldwide Experience';
const WORLDWIDE_COLLECTION = 'Worldwide Collection';
class SearchListPageElements extends React.Component {
	static propTypes = {
		query: PropTypes.string,
		cityCode: PropTypes.string,
		cityBasedSearchResults: PropTypes.object,
		worldWideSearchResults: PropTypes.object,
		onMountDispatch: PropTypes.func,
		showMorePressed: PropTypes.func,
		onAddWorldWideProduct: PropTypes.func,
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
				cityCode,
			);
		}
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
		const filteredProductHits = filterSearchResults(productHits)?.map(
			result => {
				result.resultType = isCityBasedSearch
					? CITY_EXPERIENCE
					: WORLDWIDE_EXPERIENCE;
				return result;
			},
		);
		const filteredCollectionHits = filterSearchResults(collectionHits)?.map(
			result => {
				result.resultType = isCityBasedSearch
					? CITY_COLLECTION
					: WORLDWIDE_COLLECTION;
				return result;
			},
		);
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
				? strings.formatString(
						strings.CP_TOP_CARD_DESC,
						'',
						`<b>${cityDisplayName}</b>`,
				  )
				: strings.SEARCH_LIST_PAGE.WORLD_EXPERIENCES
		}</span>`;

		return (
			<div className='search-page-wrapper'>
				{filteredCollectionHits.length > 0 ? (
					<div className='products-search-results'>
						<DangerousHTML
							className={'search-count-display'}
							html={`${collectionsSearchResultHeading.replace(
								/\r\n/g,
								'<br>',
							)}`}
						/>
						<SearchCollectionCardList
							collections={filteredCollectionHits}
							query={query}
							lang={lang}
						/>
					</div>
				) : null}
				{filteredProductHits.length > 0 ? (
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
							query={query}
							showCityName={cityCode === ''}
							showMoreText={strings.SEARCH_LIST_PAGE.SHOW_MORE}
							showShowMore={
								productHits.length <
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
					<SearchListContainer>
						<NoResultsSvg height={300} />
						<div>
							<h2
								css={`
									${getFontDetailsByLabel(
										TYPE_LABELS.HEADING_LARGE,
									)}
									margin-bottom: 12px;
								`}
							>
								{strings.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
							</h2>
							<p
								css={`
									${getFontDetailsByLabel(
										TYPE_LABELS.PARAGRAPH_LARGE,
									)}
									font-size: 17px !important;
									margin-bottom: 20px;
								`}
							>
								{strings.SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT}
							</p>
							<Link prefetch={true} href={'/'} as={'/'}>
								<a>
									<GoHomeButton>
										{strings.SEARCH_LIST_PAGE.GO_HOME}
									</GoHomeButton>
								</a>
							</Link>
						</div>
					</SearchListContainer>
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
						<LH2>
							{strings.SEARCH_LIST_PAGE.SHOWING_RESULTS}{' '}
							<span className='bold-text'>{query}</span>{' '}
						</LH2>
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
