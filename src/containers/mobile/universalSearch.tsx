import React, { Component } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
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
import { debounce } from 'Utils/gen';
import { doesCityMatchesQuery } from 'Utils/searchUtils';
import {
	getActiveModal,
	getAllCollectionIds,
	getCitiesMap,
	getCloseByCityCodes,
	getCollectionsMap,
	getCurrentCity,
	getCurrentLanguageCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getSandboxID,
} from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';

/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	MAX_RESULTS_SEARCH_DROPDOWN,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_ENTITY_TYPE,
	SEARCH_INDEX_SETTINGS,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const NoSearchResults = dynamic(
	() => import('Components/common/noSearchResults'),
	{ ssr: false },
);

const UniversalSearchWrapper = styled.div`
	padding-top: 2.4rem;
	height: 100%;
`;

const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 0 2.4rem;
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
	overflow-y: auto;
	overscroll-behavior: none; // Disables rubber band effect on iOS
	margin-top: 1.6rem;
	height: calc(
		100% - 8.8rem
	); // 2.4rem for padding-top + 4.8rem for search box + 1.6rem for margin-top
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

export const UNIVERSAL_SEARCH_RESULTS_WRAPPER =
	'universal-search-results-wrapper';

type UniversalSearchElementsProps = {
	citiesMap?: any;
	cityCodes?: any;
	closeByCityCodes?: any;
	onMountDispatch?: (...args: any[]) => any;
	onCitySelected?: (...args: any[]) => any;
	params?: any;
	cookies?: any;
	lang?: string;
	handleSearchBarDropdown?: (...args: any[]) => any;
	popupCloseCallback: () => void;
	activeModal: string;
};

type UniversalSearchElementsState = any;

class UniversalSearchElements extends Component<
	UniversalSearchElementsProps,
	UniversalSearchElementsState
> {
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
	};

	constructor(props: UniversalSearchElementsProps) {
		super(props);
		(this as any).inputRef = React.createRef();
		(this as any).resultsContainerRef = React.createRef();
	}

	sendAnalyticsEvent = ({ query, loadTime }: any) => {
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

	componentDidUpdate(
		prevProps: UniversalSearchElementsProps,
		prevState: UniversalSearchElementsState,
	) {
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
		const { activeModal: prevActiveModal } = prevProps;
		const { activeModal } = this.props;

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
			(this as any).onSuggestionsRendered?.();
		}

		switch (true) {
			case !prevUniversalInputValue && !!universalInputValue:
				this.fetchSuggestions(universalInputValue);
				break;
			case prevUniversalInputValue !== universalInputValue:
				// @ts-expect-error
				this.debouncedFetchSuggestions(universalInputValue);
				break;
			default:
				break;
		}

		(this as any).resultsContainerRef.current?.addEventListener(
			'touchstart',
			() => {
				(this as any).inputRef.current.blur();
			},
		);

		// Reset state when popup is closed.
		if (prevActiveModal && !activeModal) {
			(this as any).inputRef.current?.blur();
			this.setState({
				universalInputValue: '',
				topCitySearchCodeResults: [],
				topProductSearchCodeResults: [],
				topCollectionsSearchCodeResults: [],
			});
		}
	}

	componentWillUnmount() {
		this.debouncedFetchSuggestions.cancel();

		(this as any).resultsContainerRef.current?.removeEventListener(
			'touchstart',
			() => {
				(this as any).inputRef.current.blur();
			},
		);
	}

	calculateLoadTime = ({ query, startTime }: any) => {
		const onSuggestionsRendered = () => {
			const endTime = Date.now();
			const loadTime = endTime - startTime + SEARCH_DEBOUNCE_DELAY;
			this.sendAnalyticsEvent({ query, loadTime });
		};
		return onSuggestionsRendered.bind(this);
	};

	fetchSuggestions = (query: any) => {
		// @ts-expect-error TS(2339): Property 'citySearchIndex' does not exist on type ... Remove this comment to see the full error message
		const { citySearchIndex, productSearchIndex, collectionSearchIndex } =
			this.props;

		if (query.length) {
			(this as any).onSuggestionsRendered = this.calculateLoadTime({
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
						indexSetting: SEARCH_INDEX_SETTINGS.PRODUCT,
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

	handleUniversalSearchInput = (e: any) => {
		this.setState({
			universalInputValue: e.target.value,
		});
	};

	// @ts-expect-error TS(7031): Binding element 'searchType' implicitly has an 'an... Remove this comment to see the full error message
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
		if ((this as any).showCloseByCities) {
			initialState = 'Top Destinations';
		} else if ((this as any).showRecentSearches) {
			initialState = 'Recently Searched';
		}
		handleSearchBarDropdown?.({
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
		(this as any).inputRef.current.focus();
	};

	getCombinedResults = () => {
		const { citiesMap, lang } = this.props;
		const {
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
			universalInputValue,
		} = this.state;

		const labelResults = ({ arr, key = 'searchType', val }: any) => {
			return arr.map((item: any) => {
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

		const doesCityQueryMatches = doesCityMatchesQuery({
			query: universalInputValue,
			cityResult: topCitySearchCodeResults?.[0],
		});
		const combinedResults = doesCityQueryMatches
			? [...cityResults, ...productResults, ...collectionResults]
			: [...productResults, ...collectionResults, ...cityResults];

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

	handleKeyDown = (event: React.KeyboardEvent) => {
		const { key } = event;
		if (key === 'Enter') {
			(this as any).inputRef.current.blur();
		}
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
		const { popupCloseCallback } = this.props;

		popupCloseCallback();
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
			isFetchingCityResults,
			isFetchingExperiencesResults,
			isFetchingCollectionsResults,
		} = this.state;
		const {
			citiesMap,
			closeByCityCodes,
			lang,
			// @ts-expect-error TS(2339): Property 'currentCity' does not exist on type 'Rea... Remove this comment to see the full error message
			currentCity,
			// @ts-expect-error TS(2339): Property 'collectionsMap' does not exist on type '... Remove this comment to see the full error message
			collectionsMap,
			// @ts-expect-error TS(2339): Property 'collectionIds' does not exist on type 'R... Remove this comment to see the full error message
			collectionIds,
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

		(this as any).showCloseByCities = showCloseByCities;
		(this as any).showRecentSearches = showRecentSearches;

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
		const noResultsFound =
			universalInputValue &&
			!isFetchingResults &&
			!combinedSearchResults.length;

		return (
			<UniversalSearchWrapper>
				<div>
					<SearchBoxWrapper>
						<SearchInputContainer
							className={searchInputContainerClass}
						>
							<BackIcon onClick={this.onBackIconClick}>
								<ChevronBack />
							</BackIcon>
							<input
								id={UNIVERSAL_SEARCH_ID}
								type='search'
								autoComplete='off'
								value={universalInputValue}
								onChange={this.handleUniversalSearchInput}
								placeholder={this.getSearchPlaceholder()}
								onFocus={this.handleCitySearchFocus}
								onBlur={this.handleCitySearchBlur}
								ref={(this as any).inputRef}
								onKeyDown={this.handleKeyDown}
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
					<SearchResultsWrapper
						ref={(this as any).resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
					>
						<Conditional if={showCloseByCities}>
							<SearchResults
								// @ts-expect-error
								title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
								results={getDetailedCityData(
									closeByCityCodes,
									citiesMap,
								)}
								numberOfResults={3}
								isNearBy
								handleResultsClick={this.handleResultsClick}
							/>
						</Conditional>
						<Conditional if={showCloseByCities}>
							<SearchResults
								// @ts-expect-error
								title={strings.TOP_COLLECTIONS}
								results={getDetailedCollectionData(
									collectionIds,
									collectionsMap,
								)}
								numberOfResults={5}
								isRecentSearches
								isNearBy
								isTopCollections
								handleResultsClick={this.handleResultsClick}
							/>
						</Conditional>
						<Conditional if={showRecentSearches}>
							<SearchResults
								// @ts-expect-error
								title={strings.CITY_SEARCH_PAGE.RECENT_SEARCHES}
								results={recentCitySearches}
								numberOfResults={5}
								isRecentSearches={true}
								handleResultsClick={this.handleResultsClick}
							/>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={universalInputValue.length && !noResultsFound}>
					<SearchResultsWrapper
						ref={(this as any).resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
					>
						<SearchResults
							// @ts-expect-error
							title={strings.SEARCH_RESULTS}
							results={combinedSearchResults}
							numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
							isNearBy={false}
							isSearchResults={true}
							handleResultsClick={this.handleResultsClick}
						/>
						<Conditional if={combinedSearchResults.length}>
							<Link
								as={searchPageUrl}
								href={searchPageUrl}
								passHref
							>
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
										<SearchIcon
											stroke={colors.GREY_DS.G2}
										/>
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
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={noResultsFound}>
					<NoSearchResults />
				</Conditional>
			</UniversalSearchWrapper>
		);
	}
}

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCity: getCurrentCity(state),
	collectionsMap: getCollectionsMap(state),
	collectionIds: getAllCollectionIds(state),
	hsid: getSandboxID(state),
	currentPage: getCurrentPage(state),
	lang: getCurrentLanguageCode(state),
	activeModal: getActiveModal(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCitySelected({ cityCode, cookies }) {
		// @ts-expect-error TS(2345): Argument of type '{ cityCode: any; cookies: any; }... Remove this comment to see the full error message
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const connectUniversalSearch = connect(mapStateToProps, mapDispatchToProps);

const UniversalSearch = connectUniversalSearch(
	// @ts-expect-error TS(2345): Argument of type 'ComponentType<ExcludeRouterProps... Remove this comment to see the full error message
	withRouter(withCookies(UniversalSearchElements)),
);

export default UniversalSearch;
