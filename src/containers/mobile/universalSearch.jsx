/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import withCookies from 'HOC/withCookies';
import Conditional from 'Components/common/conditional';
import { NoResultsSection } from 'Components/common/universalSearch';
import RenderOneOf from 'Components/common/renderOneOf';

/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';

/* Constants */
import { strings } from 'Constants/strings';
import {
	HSID_DEFAULT_VALUE,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_LOCATION,
} from 'Constants/constants';

/* Assets */
import { CloseSVGIcon, SmallSearchIconSvg } from 'Assets/svg/feedPage';
import { ChevronBack } from 'Assets/commonSvgs';

/* Utilities */
import {
	getAllCollectionIds,
	getCitiesMap,
	getCloseByCityCodes,
	getCollectionsMap,
	getCurrentCity,
	getDiscoverableCityCodes,
	getHost,
	getSandboxID,
	getUser,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { getAlgoliaIndexSetting } from 'Utils/algoliaUtils';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { getDetailedCollectionData } from 'Utils/categoryUtils';
import { getWebPathString } from 'Utils/urlUtils';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { debounce } from 'Utils/gen';
import SearchResults from 'Components/common/searchResults';
import { withRouter } from 'next/router';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { VARIANTS } from 'Constants/experiments';

/* Styled Components */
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

const ResultSection = styled.div`
	display: flex;
	flex-direction: column;

	&.top-collection-section {
		margin-top: 1.4em;
	}

	.result-section-heading {
		margin: 0.8rem 2.4rem;
	}
`;

const SearchIcon = styled.div`
	width: 1.6em;
	height: 1.6em;

	svg {
		width: 1.6em;
		height: 1.6em;
	}
`;

const SearchResultsWrapper = styled.div`
	margin-top: 2.4rem;
`;

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4em;
		max-width: fit-content;
	}

	&.city-link {
		padding: 1em 2.4em;
		font-size: 10px;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 4.4em;
		height: 4.4em;
		border: 1px solid ${colors.GREY.E2};
		background-color: ${colors.GREY.F8};
		border-radius: 0.4em;

		svg {
			width: 1.8em;
			height: 1.8em;
		}
	}

	.city-description {
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin-left: 1.2em;
		font-size: 10px;

		.city-name {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.country-name {
			margin-top: 0.2rem;
			color: ${colors.GREY['88']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.search-item-container {
		display: flex;
		font-size: 10px;
		margin-left: 1.2em;
		justify-content: center;
		align-items: center;

		.input-text {
			font-size: 1.6em;
			font-family: ${fonts.HALYARD.DISPLAY};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};
			line-height: 1.2857142857em;
		}

		.search-text {
			color: ${colors.GREY['88']};
			margin-right: 0.4em;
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
		user: PropTypes.object,
		params: PropTypes.object,
		host: PropTypes.string,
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
		searchAdoptionExperimentVariant: null,
	};

	constructor(props) {
		super(props);
		this.inputRef = React.createRef();
	}

	componentDidMount() {
		const { q } = this.props.router.query;
		if (!q) this.inputRef.current.focus();
		this.getSearchExperimentVariant();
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

		if (prevState.universalInputValue !== this.state.universalInputValue) {
			this.debouncedFetchSuggestions(this.state.universalInputValue);
		}
		this.getSearchExperimentVariant();
	}
	componentWillUnmount() {
		this.debouncedFetchSuggestions.cancel();
	}

	getSearchExperimentVariant = () => {
		const { searchAdoptionExperimentVariant } = this.state;
		const { hsid } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
				noTrack: true,
			});
			this.setState({ searchAdoptionExperimentVariant: variant });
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
		if (query.length > 0) {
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
					citySearchIndex
						.search(
							query,
							getAlgoliaIndexSetting(
								[
									'displayName',
									'country.displayName',
									'timeZone',
								],
								1,
								true,
							),
						)
						.then(({ hits }) => {
							this.setState({
								topCitySearchCodeResults: hits,
								isFetchingCityResults: false,
							});
						});

					productSearchIndex
						.search(
							query,
							getAlgoliaIndexSetting(['name'], 2, false),
						)
						.then(({ hits }) => {
							this.setState({
								topProductSearchCodeResults: hits,
								isFetchingExperiencesResults: false,
							});
						});

					collectionSearchIndex
						.search(
							query,
							getAlgoliaIndexSetting(['displayName'], 2, false),
						)
						.then(({ hits }) => {
							this.setState({
								topCollectionsSearchCodeResults: hits,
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
			case 'city':
				suggestionType = ANALYTICS_PROPERTIES.CITY;
				break;
			case 'collections':
				suggestionType = ANALYTICS_PROPERTIES.COLLECTION;
				break;
			case 'product':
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
	};

	getCombinedResults = () => {
		const { citiesMap, lang } = this.props;
		const {
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
		} = this.state;

		const labelResults = ({ arr, key, val }) => {
			return arr.map(item => {
				item[key] = val;
				return item;
			});
		};

		const combinedResults = [
			...labelResults({
				arr: topCollectionsSearchCodeResults,
				key: 'searchType',
				val: 'collections',
			}),
			...labelResults({
				arr: topProductSearchCodeResults,
				key: 'searchType',
				val: 'product',
			}),
			...labelResults({
				arr: topCitySearchCodeResults,
				key: 'searchType',
				val: 'city',
			}),
		];

		combinedResults.forEach(results => {
			const { cityCode, urlSlugs, id, cityName, searchType } = results;
			let pageHref;
			let countryAndCityDescription;
			const countryName = getCityCountryName(citiesMap, cityCode);
			switch (searchType) {
				case 'city':
					pageHref = urlSlugs[lang ? lang.toUpperCase() : 'EN'];
					countryAndCityDescription = countryName;
					break;
				case 'collections':
					pageHref = `${lang ? `/${lang}` : ''}/collection/${id}`;
					countryAndCityDescription = `${cityName}${
						countryName ? `, ${countryName}` : ''
					}`;
					break;
				case 'product':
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
			searchAdoptionExperimentVariant,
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
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;

		return (
			<UniversalSearchWrapper>
				<div className='fixed-container'>
					<SearchBoxWrapper>
						<SearchInputContainer
							className={searchInputContainerClass}
						>
							<RenderOneOf
								positionalConditions={[
									!isTreatment,
									isTreatment,
								]}
							>
								<SearchIcon>
									<SmallSearchIconSvg />
								</SearchIcon>
								<BackIcon onClick={this.onBackIconClick}>
									<ChevronBack />
								</BackIcon>
							</RenderOneOf>
							<input
								type='search'
								autoComplete='off'
								value={universalInputValue}
								onChange={this.handleUniversalSearchInput}
								placeholder={
									strings.CITY_SEARCH_PAGE.HEADING_MOBILE
								}
								onFocus={this.handleCitySearchFocus}
								onBlur={this.handleCitySearchBlur}
								ref={this.inputRef}
							/>
						</SearchInputContainer>
						<Conditional if={universalInputValue}>
							<div
								className={`cross-icon-container`}
								onTouchStart={this.handleCrossButton}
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
							/>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>
				{universalInputValue.length > 0 ? (
					<SearchResultsWrapper>
						<SearchResults
							title={null}
							results={this.getCombinedResults()}
							numberOfResults={5}
							isNearBy={false}
							isSearchResults={true}
							handleResultsClick={this.handleResultsClick}
						/>
					</SearchResultsWrapper>
				) : null}
				<Conditional if={universalInputValue}>
					<Link as={searchPageUrl} href={searchPageUrl} passHref>
						<SearchResultLinks
							className='city-link'
							href={searchPageUrl}
							onClick={() => {
								this.handleResultsClick({
									searchType:
										ANALYTICS_PROPERTIES.SEARCH_QUERY,
								});
							}}
						>
							<div className={'icon-container'}>
								<SmallSearchIconSvg className='digital-icon' />
							</div>
							<div className={'search-item-container'}>
								<h2 className='input-text search-text '>
									{strings.STICKY_FOOTER.HEADING.SEARCH}
								</h2>
								<h2 className='input-text'>
									{universalInputValue}
								</h2>
							</div>
						</SearchResultLinks>
					</Link>
				</Conditional>
				<Conditional if={false}>
					<NoResultsSection className='explore-digital-experiences-section'>
						<span className='explore-dex-text mobile-search'>
							{strings.CITY_SEARCH_PAGE.SEARCHING}
						</span>
					</NoResultsSection>
				</Conditional>
			</UniversalSearchWrapper>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	user: getUser(state),
	currentCity: getCurrentCity(state),
	collectionsMap: getCollectionsMap(state),
	collectionIds: getAllCollectionIds(state),
	host: getHost(state),
	hsid: getSandboxID(state),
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
