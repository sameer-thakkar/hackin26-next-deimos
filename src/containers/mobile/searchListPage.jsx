import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import SearchCardGrid from 'Components/mobile/searchCardGrid';
import SearchHeader from 'Components/mobile/searchHeader';
import DangerousHTML from 'Components/common/dangerousHTML';
import PageLoader from 'Components/common/pageLoader';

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

import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

import { NoResultsSvg } from 'Assets/svg/alert';
import Conditional from 'Components/common/conditional';

const GoHomeButton = styled.button`
	padding: 12px 80px;
	width: 100%;
	background: ${colors.PURPS};
	border-radius: 8px;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
`;

const SearchListPageHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	color: ${colors.GREY_DS.G2};
	padding: 2rem;
`;

const NotFoundContainer = styled.div`
	margin: 0.4rem auto 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 1rem;
	text-align: center;
	padding-bottom: 2rem;
`;

const NotFoundHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	margin-bottom: 8px;
`;

const NotFoundText = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	margin-bottom: 24px;
`;

class SearchListPageElements extends React.Component {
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
	}

	render() {
		const {
			query,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
			helmetFunctions,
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
			<SearchResultsPage
				helmetFunctions={helmetFunctions}
				query={query}
				cityBasedSearchResults={cityBasedSearchResults}
				worldWideSearchResults={worldWideSearchResults}
				cityCode={cityCode}
				citiesMap={this.props.citiesMap}
				showMorePressed={this.props.showMorePressed}
			/>
		);
	}
}

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = connectSearchListPage(SearchListPageElements);

export default SearchListPage;

function SearchResultsPage({
	helmetFunctions,
	cityBasedSearchResults,
	worldWideSearchResults,
	cityCode,
	citiesMap,
	showMorePressed,
}) {
	const router = useRouter();
	const query = router.query?.q;

	return (
		<div className='search-page-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<SearchHeader searched={query} />
			<Conditional
				if={hasSearchResults(cityBasedSearchResults) && cityCode}
			>
				<ProductCollectionSection
					searchResults={cityBasedSearchResults}
					isCityBasedSearch={true}
					query={query}
					cityCode={cityCode}
					showMorePressed={showMorePressed}
					citiesMap={citiesMap}
				/>
			</Conditional>
			<Conditional if={hasSearchResults(worldWideSearchResults)}>
				<ProductCollectionSection
					searchResults={worldWideSearchResults}
					isCityBasedSearch={false}
					cityCode={cityCode}
					showMorePressed={showMorePressed}
					query={query}
					citiesMap={citiesMap}
				/>
			</Conditional>
			<NoResultFound
				query={query}
				cityBasedSearchResults={cityBasedSearchResults}
				worldWideSearchResults={worldWideSearchResults}
			/>
		</div>
	);
}

const ProductCollectionSection = ({
	searchResults,
	isCityBasedSearch,
	cityCode,
	showMorePressed,
	query,
	citiesMap,
	...props
}) => {
	if (!hasAvailableSearchResults(searchResults)) {
		return null;
	}
	const {
		products: { hits: productHits, tHits: totalResults, nextPageUrl },
	} = searchResults;
	const filteredProductHits = filterSearchResults(productHits);
	const totalUnavailableResults = getTotalUnavailableResults(productHits);
	const cityDisplayName = citiesMap?.[cityCode]?.displayName;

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
			<Conditional if={filteredProductHits.length > 0}>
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
							productHits.length <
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
			</Conditional>
		</div>
	);
};

function NoResultFound(props) {
	const { query, cityBasedSearchResults, worldWideSearchResults } = props;
	if (
		hasAvailableSearchResults(cityBasedSearchResults) ||
		hasAvailableSearchResults(worldWideSearchResults)
	) {
		return null;
	}
	return (
		<div className='no-results-found'>
			<SearchListPageHeading>
				{strings.SEARCH_LIST_PAGE.SHOWING_RESULTS} <b>{query}</b>
			</SearchListPageHeading>
			<div className='products-search-results'>
				<div className='search-count-display'>
					<NotFoundContainer>
						<NoResultsSvg width={300} />
						<div>
							<NotFoundHeading>
								{strings.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
							</NotFoundHeading>
							<NotFoundText>
								{strings.SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT}
							</NotFoundText>
							<Link href={'/'} as={'/'}>
								<a>
									<GoHomeButton>
										{strings.SEARCH_LIST_PAGE.GO_HOME}
									</GoHomeButton>
								</a>
							</Link>
						</div>
					</NotFoundContainer>
				</div>
			</div>
		</div>
	);
}
