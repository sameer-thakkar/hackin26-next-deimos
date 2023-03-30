import React, { Component } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchResults from 'Components/common/searchResults';

import { ChevronBack } from 'Assets/commonSvgs';
import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { getSearchResultsForIndex } from 'Utils/algoliaUtils';
import { trackEvent } from 'Utils/analytics';
import { getDetailedCollectionData } from 'Utils/categoryUtils';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { debounce } from 'Utils/gen';
import { doesCityMatchesQuery } from 'Utils/searchUtils';
import {
	getAllCollectionIds,
	getCitiesMap,
	getCloseByCityCodes,
	getCollectionsMap,
	getCurrentCity,
	getCurrentPage,
	getDiscoverableCityCodes,
	getSandboxID,
} from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';

/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	HSID_DEFAULT_VALUE,
	MAX_RESULTS_SEARCH_DROPDOWN,
	PAGE_TYPE,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_ENTITY_TYPE,
	SEARCH_INDEX_SETTINGS,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const NoSearchResults = dynamic(
	() => import('Components/common/noSearchResults'),
	{ ssr: false },
);

const UniversalSearchWrapper = styled.div`
	padding-bottom: 6.2em;

	.fixed-container {
		width: 100%;
		position: fixed;
		top: 0;
		z-index: 100001;
		background: ${colors.WHITE};
	}
`;

const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 1.6em 2.4em 0 2.4em;
	height: 4.8em;
	justify-content: space-between;
	align-items: center;
	transition: width 3s linear;
	position: relative;

	svg.close-svg {
		width: 1.6em;
		height: 1.6em;
	}

	.cross-icon-container {
		position: absolute;
		right: 1.6em;
	}
`;

const SearchInputContainer = styled.div`
	display: flex;
	height: 4.8em;
	justify-content: flex-start;
	align-items: center;
	padding: 0 1.6em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	width: calc(100vw - 3.2em);
	transition: width 3s linear;

	&.focused-input {
		border: 1px solid ${colors.GREY['66']};
	}

	input {
		width: calc(100vw - 8em);
		height: 100%;
		margin-left: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['44']};

		&::placeholder {
			color: ${colors.GREY['9F']};
		}

		&:focus {
			outline: none;
		}
	}
`;

const SearchResultsWrapper = styled.div`
	margin-top: 2.4rem;
`;

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	&.result-link {
		padding: 1em 2.4em;
		font-size: 10px;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 4.2rem;
		height: 4.2rem;
		background-color: ${colors.GREY.F8};
		border-radius: 0.4rem;

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	.search-item-container {
		margin-left: 1.2rem;

		.query-text {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.search-text {
			color: ${colors.GREY_DS.G4};
			margin-bottom: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}
`;

const BackIcon = styled.div`
	width: 2.4rem;
	height: 2.4rem;
	margin-left: -0.8rem;
	display: flex;
	align-items: center;
	justify-content: center;

	svg {
		width: 1.6rem;
		height: 1.6rem;
	}
`;

class UniversalSearchElements extends Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		cityCodes: PropTypes.object,
		closeByCityCodes: PropTypes.object,
		onMountDispatch: PropTypes.func,
		onCitySelected: PropTypes.func,
		params: PropTypes.object,
		cookies: PropTypes.object,
		lang: PropTypes.string,
		searchLocation: PropTypes.string,
		handleSearchBarDropdown: PropTypes.func,
	};

	state = {
		universalInputValue: '',
		isUniversalSearchInputFocused: false,
		UniversalSearchResults: null,
		isFetchingCityResults: false,
		isFetchingCollectionsResults: false,
		isFetchingExperiencesResults: false,
		topCitySearchCodeResults: [],
		topProductSearchCodeResults: [],
		topCollectionsSearchCodeResults: [],
		searchEfficacyExperimentVariant: null,
	};

	constructor(props) {
		super(props);
		this.inputRef = React.createRef();
	}

	componentDidMount() {
		const { q } = this.props.router.query;
		if (!q) this.inputRef.current.focus();
	}

	sendAnalyticsEvent = ({ query, loadTime }) => {
		const {
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
		} = this.state;
		const numOfSuggestions =
			topCitySearchCodeResults.length +
			topProductSearchCodeResults.length +
			topCollectionsSearchCodeResults.length;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.SUGGESTIONS_VIEWED,
			Placement: SEARCH_LOCATION.TOP,
			[ANALYTICS_PROPERTIES.NUMBER_OF_SUGGESTIONS]: numOfSuggestions,
			Query: query,
			[ANALYTICS_PROPERTIES.NUMBER_OF_CITY_SUGGESTIONS]:
				topCitySearchCodeResults.length,
			[ANALYTICS_PROPERTIES.NUMBER_OF_EXPERIENCE_SUGGESTIONS]:
				topProductSearchCodeResults.length,
			[ANALYTICS_PROPERTIES.NUMBER_OF_COLLECTION_SUGGESTIONS]:
				topCollectionsSearchCodeResults.length,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
		});
	};

	componentDidUpdate(_prevProps, prevState) {
		const {
			universalInputValue,
			isFetchingCityResults,
			isFetchingCollectionsResults,
			isFetchingExperiencesResults,
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
		} = this.state;
		const { universalInputValue: prevUniversalInputValue } = prevState;
		if (
			!isFetchingCollectionsResults &&
			!isFetchingExperiencesResults &&
			!isFetchingCityResults &&
			universalInputValue &&
			(topCollectionsSearchCodeResults !==
				prevState.topCollectionsSearchCodeResults ||
				topProductSearchCodeResults !==
					prevState.topProductSearchCodeResults ||
				topCitySearchCodeResults !== prevState.topCitySearchCodeResults)
		) {
			this.onSuggestionsRendered?.();
		}

		switch (true) {
			case !prevUniversalInputValue && !!universalInputValue:
				this.fetchSuggestions(universalInputValue);
				break;
			case prevUniversalInputValue !== universalInputValue:
				this.debouncedFetchSuggestions(universalInputValue);
				break;
			default:
				break;
		}

		this.getSearchExperimentVariant();
	}
	componentWillUnmount() {
		this.debouncedFetchSuggestions.cancel();
	}

	getSearchExperimentVariant = () => {
		const { searchEfficacyExperimentVariant } = this.state;
		const { hsid, currentPage } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
				currentPage === PAGE_TYPE.HOME ||
					currentPage === PAGE_TYPE.CITY ||
					currentPage === PAGE_TYPE.COLLECTION,
			);
			this.setState({ searchEfficacyExperimentVariant: variant });
		}
	};

	calculateLoadTime = ({ query, startTime }) => {
		const onSuggestionsRendered = () => {
			const endTime = Date.now();
			const loadTime = endTime - startTime + SEARCH_DEBOUNCE_DELAY;
			this.sendAnalyticsEvent({ query, loadTime });
		};
		return onSuggestionsRendered.bind(this);
	};

	fetchSuggestions = query => {
		const { citySearchIndex, productSearchIndex, collectionSearchIndex } =
			this.props;
		const { searchEfficacyExperimentVariant } = this.state;
		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;

		if (query.length) {
			this.onSuggestionsRendered = this.calculateLoadTime({
				query,
				startTime: Date.now(),
			});
			this.setState(
				{
					isFetchingCityResults: true,
					isFetchingCollectionsResults: true,
					isFetchingExperiencesResults: true,
				},
				() => {
					getSearchResultsForIndex({
						searchIndex: citySearchIndex,
						query,
						indexSetting: SEARCH_INDEX_SETTINGS.CITY,
					}).then(cityHits => {
						this.setState({
							topCitySearchCodeResults: cityHits,
							isFetchingCityResults: false,
						});
					});

					getSearchResultsForIndex({
						searchIndex: productSearchIndex,
						query,
						indexSetting: {
							...SEARCH_INDEX_SETTINGS.PRODUCT,
							...(isTreatment && { hitsPerPage: 3 }),
						},
					}).then(productHits => {
						this.setState({
							topProductSearchCodeResults: productHits,
							isFetchingExperiencesResults: false,
						});
					});

					getSearchResultsForIndex({
						searchIndex: collectionSearchIndex,
						query,
						indexSetting: SEARCH_INDEX_SETTINGS.COLLECTION,
					}).then(collectionHits => {
						this.setState({
							topCollectionsSearchCodeResults: collectionHits,
							isFetchingCollectionsResults: false,
						});
					});
				},
			);
		}
	};

	debouncedFetchSuggestions = debounce(
		this.fetchSuggestions,
		SEARCH_DEBOUNCE_DELAY,
	);

	handleUniversalSearchInput = e => {
		this.setState({
			universalInputValue: e.target.value,
		});
	};

	handleResultsClick = ({ rank = null, searchType, resultTitle = null }) => {
		//city , collection, product, 'Search Query', 'Enter Key'
		let suggestionType = searchType;

		switch (searchType) {
			case SEARCH_ENTITY_TYPE.CITY:
				suggestionType = ANALYTICS_PROPERTIES.CITY;
				break;
			case SEARCH_ENTITY_TYPE.COLLECTION:
				suggestionType = ANALYTICS_PROPERTIES.COLLECTION;
				break;
			case SEARCH_ENTITY_TYPE.PRODUCT:
				suggestionType = ANALYTICS_PROPERTIES.EXPERIENCE;
				break;
			default:
				break;
		}

		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.SUGGESTION_CLICKED,
			'Suggestion Type': suggestionType,
			Query: this.state.universalInputValue,
			Ranking: rank,
			'Suggestion State': resultTitle || 'User Query',
		});
	};

	handleCitySearchFocus = () => {
		const { handleSearchBarDropdown } = this.props;
		let initialState;
		if (this.showCloseByCities) {
			initialState = 'Top Destinations';
		} else if (this.showRecentSearches) {
			initialState = 'Recently Searched';
		}
		handleSearchBarDropdown({
			searchLocation: SEARCH_LOCATION.TOP,
			initialState,
		});
		this.setState({ isUniversalSearchInputFocused: true });
	};

	handleCitySearchBlur = () => {
		this.setState({ isUniversalSearchInputFocused: false });
	};

	handleCrossButton = () => {
		this.setState({
			universalInputValue: '',
			isUniversalSearchInputFocused: false,
			UniversalSearchResults: null,
			isFetchingCityResults: false,
			isFetchingCollectionsResults: false,
			isFetchingExperiencesResults: false,
			topCitySearchCodeResults: [],
			topProductSearchCodeResults: [],
			topCollectionsSearchCodeResults: [],
		});
		this.inputRef.current.focus();
	};

	getCombinedResults = () => {
		const { citiesMap, lang } = this.props;
		const {
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
			searchEfficacyExperimentVariant,
			universalInputValue,
		} = this.state;

		const labelResults = ({ arr, key = 'searchType', val }) => {
			return arr.map(item => {
				item[key] = val;
				return item;
			});
		};

		const collectionResults = labelResults({
			arr: topCollectionsSearchCodeResults,
			val: SEARCH_ENTITY_TYPE.COLLECTION,
		});
		const productResults = labelResults({
			arr: topProductSearchCodeResults,
			val: SEARCH_ENTITY_TYPE.PRODUCT,
		});
		const cityResults = labelResults({
			arr: topCitySearchCodeResults,
			val: SEARCH_ENTITY_TYPE.CITY,
		});

		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;
		const doesCityQueryMatches = doesCityMatchesQuery({
			query: universalInputValue,
			cityResult: topCitySearchCodeResults?.[0],
		});
		const combinedResults = isTreatment
			? doesCityQueryMatches
				? [...cityResults, ...productResults, ...collectionResults]
				: [...productResults, ...collectionResults, ...cityResults]
			: [...collectionResults, ...productResults, ...cityResults];

		combinedResults.forEach(results => {
			const { cityCode, urlSlugs, id, cityName, searchType } = results;
			const countryName = getCityCountryName(citiesMap, cityCode);
			let pageHref, countryAndCityDescription;

			switch (searchType) {
				case SEARCH_ENTITY_TYPE.CITY:
					pageHref = urlSlugs[lang ? lang.toUpperCase() : 'EN'];
					countryAndCityDescription = countryName;
					break;
				case SEARCH_ENTITY_TYPE.COLLECTION:
					pageHref = `${lang ? `/${lang}` : ''}/collection/${id}`;
					countryAndCityDescription = `${cityName}${
						countryName ? `, ${countryName}` : ''
					}`;
					break;
				case SEARCH_ENTITY_TYPE.PRODUCT:
					pageHref = `${lang ? `/${lang}` : ''}/tour/${id}`;
					countryAndCityDescription = `${cityName}${
						countryName ? `, ${countryName}` : ''
					}`;
					break;
				default:
					pageHref = null;
					break;
			}
			results.countryAndCityDescription = countryAndCityDescription;
			results.pageHref = pageHref;
		});

		return combinedResults;
	};

	getSearchPlaceholder = () => {
		const { isUniversalSearchInputFocused } = this.state;

		switch (true) {
			case isUniversalSearchInputFocused:
				return '';
			default:
				return strings.CITY_SEARCH_PAGE.HEADING_MOBILE;
		}
	};

	onBackIconClick = () => {
		const { router } = this.props;
		router.back();
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.SEARCH_BACK_TAPPED,
		});
	};

	render() {
		const {
			universalInputValue,
			isUniversalSearchInputFocused,
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
			searchEfficacyExperimentVariant,
			isFetchingCityResults,
			isFetchingExperiencesResults,
			isFetchingCollectionsResults,
		} = this.state;
		const {
			citiesMap,
			closeByCityCodes,
			lang,
			currentCity,
			collectionsMap,
			collectionIds,
			searchLocation,
		} = this.props;
		let cityDisplayName = '';
		if (currentCity) {
			cityDisplayName = currentCity?.displayName;
		}
		const recentCitySearches = getRecentEntitiesFromLocalStore();
		const showCloseByCities =
			closeByCityCodes &&
			closeByCityCodes.length > 0 &&
			!universalInputValue &&
			!(recentCitySearches && recentCitySearches.length > 0);
		const showRecentSearches =
			recentCitySearches &&
			recentCitySearches.length > 0 &&
			!showCloseByCities &&
			!universalInputValue;
		const doesUniversalSearchResultExists = !!(
			(topCitySearchCodeResults && topCitySearchCodeResults.length > 0) ||
			(topProductSearchCodeResults &&
				topProductSearchCodeResults.length > 0) ||
			(topCollectionsSearchCodeResults &&
				topCollectionsSearchCodeResults.length > 0)
		);

		this.showCloseByCities = showCloseByCities;
		this.showRecentSearches = showRecentSearches;

		const searchInputContainerClass = classNames({
			'focused-input': isUniversalSearchInputFocused,
		});
		const searchPageUrl = `${
			lang ? `/${lang}` : ''
		}/search?c=${getWebPathString(
			cityDisplayName,
		)}&q=${universalInputValue}`;
		const combinedSearchResults = this.getCombinedResults();
		const isFetchingResults =
			isFetchingCityResults &&
			isFetchingExperiencesResults &&
			isFetchingCollectionsResults;
		const showSearchResultsPageLink =
			universalInputValue && combinedSearchResults.length;
		const noResultsFound =
			universalInputValue &&
			!isFetchingResults &&
			!combinedSearchResults.length;
		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;

		return (
			<UniversalSearchWrapper>
				<div className='fixed-container'>
					<SearchBoxWrapper>
						<SearchInputContainer
							className={searchInputContainerClass}
						>
							<BackIcon onClick={this.onBackIconClick}>
								<ChevronBack />
							</BackIcon>
							<input
								type='search'
								autoComplete='off'
								value={universalInputValue}
								onChange={this.handleUniversalSearchInput}
								placeholder={this.getSearchPlaceholder()}
								onFocus={this.handleCitySearchFocus}
								onBlur={this.handleCitySearchBlur}
								ref={this.inputRef}
							/>
						</SearchInputContainer>
						<Conditional if={universalInputValue}>
							<div
								className={`cross-icon-container`}
								onClick={this.handleCrossButton}
							>
								<CloseSVGIcon className={'close-svg'} />
							</div>
						</Conditional>
					</SearchBoxWrapper>
				</div>
				<Conditional
					if={
						!doesUniversalSearchResultExists && !universalInputValue
					}
				>
					<SearchResultsWrapper>
						<Conditional if={showCloseByCities}>
							<SearchResults
								title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
								results={getDetailedCityData(
									closeByCityCodes,
									citiesMap,
								)}
								numberOfResults={3}
								isNearBy={true}
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>
						<Conditional if={showCloseByCities}>
							<SearchResults
								title={strings.TOP_COLLECTIONS}
								results={getDetailedCollectionData(
									collectionIds,
									collectionsMap,
								)}
								numberOfResults={5}
								isRecentSearches={true}
								isNearBy={true}
								isTopCollections={true}
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>
						<Conditional if={showRecentSearches}>
							<SearchResults
								title={strings.CITY_SEARCH_PAGE.RECENT_SEARCHES}
								results={recentCitySearches}
								numberOfResults={5}
								isRecentSearches={true}
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={universalInputValue.length}>
					<SearchResultsWrapper>
						<SearchResults
							title={strings.SEARCH_RESULTS}
							results={combinedSearchResults}
							numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
							isNearBy={false}
							isSearchResults={true}
							handleResultsClick={this.handleResultsClick}
							isTreatment={isTreatment}
						/>
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={showSearchResultsPageLink}>
					<Link as={searchPageUrl} href={searchPageUrl} passHref>
						<SearchResultLinks
							className='result-link'
							onClick={() => {
								this.handleResultsClick({
									searchType:
										ANALYTICS_PROPERTIES.SEARCH_QUERY,
								});
							}}
						>
							<div className={'icon-container'}>
								<SearchIcon stroke={colors.GREY_DS.G2} />
							</div>
							<div className={'search-item-container'}>
								<LSpan className='search-text '>
									{strings.SEE_MORE_RESULTS_FOR}
								</LSpan>
								<p className='query-text'>
									{universalInputValue}
								</p>
							</div>
						</SearchResultLinks>
					</Link>
				</Conditional>
				<Conditional if={noResultsFound}>
					<NoSearchResults />
				</Conditional>
			</UniversalSearchWrapper>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCity: getCurrentCity(state),
	collectionsMap: getCollectionsMap(state),
	collectionIds: getAllCollectionIds(state),
	hsid: getSandboxID(state),
	currentPage: getCurrentPage(state),
});

const mapDispatchToProps = dispatch => ({
	onCitySelected({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const connectUniversalSearch = connect(mapStateToProps, mapDispatchToProps);

const UniversalSearch = connectUniversalSearch(
	withRouter(withCookies(UniversalSearchElements)),
);

export default UniversalSearch;
