
import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Router from 'next/router';
import styled, { keyframes } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchPlaceholder from 'Components/common/searchPlaceholder';
import SearchResults from 'Components/common/searchResults';

import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { SmallSearchIconSvg } from 'Assets/svg/feedPage/SmallSearchIconSvg';
import { Arrow } from 'Assets/svg/homePage';

import { getSearchResultsForIndex } from 'Utils/algoliaUtils';
import { trackEvent } from 'Utils/analytics';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { debounce, scrollElementToBelowDesktopHeader } from 'Utils/gen';
import { doesCityMatchesQuery } from 'Utils/searchUtils';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCity,
	getDiscoverableCityCodes,
	getSandboxID,
} from 'Utils/stateUtils';
import { getWebPathString, isHomePageUrl } from 'Utils/urlUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SEARCH_EFFICACY_EXP_VALUES,
} from 'Constants/analytics';
import {
	DESKTOP_HEADER_Z_INDEX,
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

/* Styled Components */
const fadeInAnimation = ($finalTopValue: any) => keyframes`
	0% {
		top: 0;
		opacity: 0;
	}
	100% {
		top: ${$finalTopValue};
		opacity: 1;
	}
`;

const StyledUniversalSearchStrip = styled.div<{ $leftLayout?: boolean }>`
	position: relative;
	top: ${({ $leftLayout }) => ($leftLayout ? '0' : '0.4rem')};
	z-index: 10;
	margin: 0 0 0.8rem;
	display: flex;
	justify-content: ${({ $leftLayout }) =>
		$leftLayout ? 'flex-start' : 'center'};
`;

const StyledUniversalSearchWrapper = styled.div<{
	$leftLayout?: boolean;
	$isSearchFocused?: boolean;
}>`
	padding: 0;
	overflow: hidden;
	position: relative;
	display: flex;
	align-items: center;
	background: ${colors.GREY_DS.G8};
	border: 1px solid ${colors.GREY_DS.G6};
	height: ${({ $leftLayout }) => ($leftLayout ? '6.4rem' : '4.8rem')};
	width: 40.8rem;
	border-radius: 0.8rem;

	${({ $leftLayout }) =>
		$leftLayout &&
		`
		background: ${colors.WHITE};
		filter: drop-shadow(0px -1px 2px rgba(0, 0, 0, 0.08)) drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.12));
	`}

	.search-helper-icon {
		width: 2rem;
		height: 2rem;
		position: absolute;
		right: 1.6rem;
		cursor: pointer;

		${({ $leftLayout }) =>
			$leftLayout &&
			`
		width: 2.4rem;
		height: 2.4rem;
		right: 2rem;
		`}
	}

	input {
		width: 100%;
		height: 100%;
		background: inherit;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		padding: ${({ $leftLayout }) =>
			$leftLayout ? ' 0 2rem 0 1.6rem' : '0 1.6rem 0'};

		&::placeholder {
			color: ${colors.GREY_DS.G4};
		}

		&:focus {
			outline: none;
		}
	}

	${({ $isSearchFocused }) =>
		$isSearchFocused &&
		`
			background: ${colors.WHITE};
			border: 1px solid ${colors.WHITE};
			box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
				0px 2px 8px rgba(0, 0, 0, 0.1);
			width: 50.8rem;
			transition: width 0.2s ease-in-out;
			z-index: 1001;
	`}
`;

const UniversalSearchResultsDropdown = styled.div<{
	$isSearchFocused?: boolean;
	$leftLayout?: boolean;
}>`
	position: absolute;
	top: 0;
	width: ${props =>
		(props as any).pageType === PAGE_TYPE.CITIES ? '38.4em' : '58.8em'};
	border-radius: 0.8em;
	background: ${colors.WHITE};
	z-index: ${({ $isSearchFocused }) => ($isSearchFocused ? 1000 : 99)};
	padding: 1.6rem 0 1.6rem 0;
	filter: drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1))
		drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1));
	animation: ${({ $leftLayout }) =>
			fadeInAnimation($leftLayout ? '7.4rem' : '5.6rem')}
		0.4s ease-in-out forwards;
`;

const SearchResultLinks = styled.a`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.6rem 1.6rem;

	&:hover,
	&.hovered {
		background: ${colors.GREY['F8']};
	}

	.search-item-container {
		display: flex;

		.search-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			color: ${colors.GREY_DS.G4};
		}

		.query-text {
			word-break: break-all;
			display: -webkit-box;
			-webkit-line-clamp: 1;
			-webkit-box-orient: vertical;
			overflow: hidden;
			margin-left: 0.4rem;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}
`;

const ModalContainer = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.4);
	width: 100%;
	height: 100vh;
	z-index: 999;
`;

const TOP_DESTINATIONS = 'Top Destinations';
const RECENTLY_SEARCHED = 'Recently Searched';

type UniversalSelectorElementsProps = {
	citiesMap?: any;
	onCitySelected?: (...args: any[]) => any;
	shallNotTransit?: boolean;
	location?: any;
	handleSearchBarDropdown?: (...args: any[]) => any;
	searchBarDropdownStatus?: string;
	autoScrollOnFocus?: boolean;
	searchLocation?: any;
	lang?: any;
	currentCity?: any;
};

type UniversalSelectorElementsState = any;
class UniversalSelectorElements extends React.Component<
	UniversalSelectorElementsProps,
	UniversalSelectorElementsState
> {
	state = {
		universalInputValue: '',
		isUniversalSearchInputFocused: false,
		isFetchingCityResults: false,
		isFetchingCollectionsResults: false,
		isFetchingExperiencesResults: false,
		topCitySearchCodeResults: [],
		topProductSearchCodeResults: [],
		topCollectionsSearchCodeResults: [],
		hoveredItem: 0,
		searchEfficacyExperimentVariant: null,
		isPlaceholderAnimationTracked: false,
	};

	containerRef = React.createRef();
	inputRef = React.createRef();

	sendAnalyticsEvent = ({ query, loadTime }: any) => {
		const { searchLocation } = this.props;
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
			Placement: searchLocation,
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
	private appMountTime: any;

	componentDidMount() {
		const { searchLocation } = this.props;
		this.appMountTime = Date.now();

		if (searchLocation === SEARCH_LOCATION.TOP) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.SEARCH_EFFICACY,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
					SEARCH_EFFICACY_EXP_VALUES.STICKY_SEARCH,
			});
		}
	}

	componentDidUpdate(
		// @ts-expect-error TS(6133): 'prevProps' is declared but its value is never rea... Remove this comment to see the full error message
		prevProps: UniversalSelectorElementsProps,
		prevState: UniversalSelectorElementsState,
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

		this.getSearchExperimentVariant();
	}

	componentWillUnmount() {
		this.debouncedFetchSuggestions.cancel();
		this.onSearchFocusOut();
	}

	setIsPlaceholderAnimationTracked = (isAnimationTracked: any) =>
		this.setState({ isPlaceholderAnimationTracked: isAnimationTracked });

	onSearchFocus = () => {
		const { searchLocation } = this.props;

		// @ts-expect-error
		this.inputRef.current.focus();

		const body = document.querySelector('body');
		// @ts-expect-error
		body.style.overflow = 'hidden';

		// Header was overlapping the modal because of the DOM structure.
		if (searchLocation === SEARCH_LOCATION.LEFT) {
			const header = document.querySelector('.header-wrapper');
			// @ts-expect-error
			header.style.zIndex = 0;
		}
	};

	onSearchFocusOut = () => {
		const { searchLocation } = this.props;

		const body = document.querySelector('body');
		const header = document.querySelector('.header-wrapper');

		// @ts-expect-error
		body.style.overflow = 'auto';

		if (searchLocation === SEARCH_LOCATION.LEFT && header) {
			// @ts-expect-error
			header.style.zIndex = DESKTOP_HEADER_Z_INDEX; // header's default z-index value.
		}

		this.setState({
			isUniversalSearchInputFocused: false,
			universalInputValue: '',
		});
	};

	handleClearInput = () => {
		this.setState({
			universalInputValue: '',
		});
		// @ts-expect-error
		this.inputRef?.current?.focus();
	};

	getSearchExperimentVariant = () => {
		const { searchEfficacyExperimentVariant } = this.state;
		// @ts-expect-error
		const { hsid } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
			);
			this.setState({ searchEfficacyExperimentVariant: variant });
		}
	};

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
		const { searchEfficacyExperimentVariant } = this.state;
		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;

		if (query.length > 0) {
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

	handleUniversalSearchInput = (e: any) => {
		this.setState({
			universalInputValue: e.target.value,
		});
	};

	handleCitySearchFocus = () => {
		const {
			// @ts-expect-error TS(2339): Property 'setFetchNearbyCities' does not exist on ... Remove this comment to see the full error message
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchLocation,
			autoScrollOnFocus,
			location,
		} = this.props;
		this.setState({
			isUniversalSearchInputFocused: true,
		});
		const isHomePage = isHomePageUrl(location.pathname);
		if (autoScrollOnFocus)
			scrollElementToBelowDesktopHeader(
				this.containerRef.current,
				isHomePage ? 150 : 5,
			);
		let initialState;
		if ((this as any).showCloseByCities) {
			initialState = TOP_DESTINATIONS;
		} else if ((this as any).showRecentSearches) {
			initialState = RECENTLY_SEARCHED;
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		handleSearchBarDropdown({
			searchLocation,
			initialState,
			placement: searchLocation,
		});
		if (setFetchNearbyCities) {
			setFetchNearbyCities();
		}
		this.onSearchFocus();
	};

	handleCloseByCities = () => {
		// @ts-expect-error TS(2339): Property 'setFetchNearbyCities' does not exist on ... Remove this comment to see the full error message
		const { setFetchNearbyCities } = this.props;
		if (setFetchNearbyCities) {
			setFetchNearbyCities();
		}
	};

	handleSearchButton = (searchPageUrl: string, isKeyboard = false) => {
		const { universalInputValue } = this.state;
		this.handleResultsClick({
			searchType: isKeyboard
				? ANALYTICS_PROPERTIES.ENTER_KEY
				: ANALYTICS_PROPERTIES.SEARCH_BUTTON,
		});
		if (searchPageUrl && universalInputValue) Router.push(searchPageUrl);
	};

	// @ts-expect-error TS(7031): Binding element 'searchType' implicitly has an 'an... Remove this comment to see the full error message
	handleResultsClick = ({ rank = null, searchType, resultTitle = null }) => {
		//city , collection, product, 'Search Button', 'Search Query', 'Enter Key'
		let suggestionType = searchType;
		const { searchLocation } = this.props;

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
			[ANALYTICS_PROPERTIES.SUGGESTION_TYPE]: suggestionType,
			Query: this.state.universalInputValue,
			Ranking: rank,
			[ANALYTICS_PROPERTIES.SUGGESTION_STATE]:
				resultTitle || ANALYTICS_PROPERTIES.USER_QUERY,
			[ANALYTICS_PROPERTIES.PLACEMENT]: searchLocation,
		});
	};

	handleKeyBoardKeys = (event: any) => {
		const { which } = event;
		const { hoveredItem, universalInputValue } = this.state;
		const searchDropdownItems = document.querySelectorAll(
			'.result-link-desktop',
		);
		let newHoveredItem = hoveredItem;
		const currentHoveredElement = document.querySelectorAll(
			'.result-link-desktop.hovered',
		);
		const hasResults = universalInputValue
			? this.getCombinedResults().length > 0
			: true;
		if (which === 40) {
			newHoveredItem =
				hoveredItem === searchDropdownItems.length
					? 1
					: hoveredItem + 1;
			if (newHoveredItem > 0) {
				const currentDropdownItem =
					searchDropdownItems[
						newHoveredItem - 1 > 0 ? newHoveredItem - 1 : 0
					];
				if (currentHoveredElement && currentHoveredElement.length > 0) {
					currentHoveredElement[0].classList.remove('hovered');
				}
				currentDropdownItem.classList.add('hovered');
			}
		} else if (which === 38) {
			newHoveredItem =
				hoveredItem === 1 || hoveredItem === 0
					? searchDropdownItems.length
					: hoveredItem - 1;
			if (newHoveredItem > 0) {
				const currentDropdownItem =
					searchDropdownItems[
						newHoveredItem - 1 > 0 ? newHoveredItem - 1 : 0
					];
				if (currentHoveredElement && currentHoveredElement.length > 0) {
					currentHoveredElement[0].classList.remove('hovered');
				}
				currentDropdownItem.classList.add('hovered');
			}
		} else if (which === 13 && hasResults) {
			const { lang, currentCity } = this.props;
			let cityDisplayName = '';
			if (currentCity) {
				cityDisplayName = currentCity?.displayName;
			}
			const { universalInputValue } = this.state;
			const searchPageUrl = `${
				lang ? `/${lang}` : ''
			}/search?q=${universalInputValue}&c=${getWebPathString(
				cityDisplayName,
			)}`;
			if (hoveredItem === 0) {
				this.handleSearchButton(searchPageUrl, true);
			} else {
				const currentDropdownItem =
					searchDropdownItems[
						hoveredItem - 1 > 0 ? hoveredItem - 1 : 0
					];
				(currentDropdownItem as any).click();
			}
		}
		this.setState({
			hoveredItem: newHoveredItem,
		});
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

	render() {
		const {
			searchLocation,
			lang,
			// @ts-expect-error TS(2339): Property 'closeByCityCodes' does not exist on type... Remove this comment to see the full error message
			closeByCityCodes,
			citiesMap,
			currentCity,
			searchBarDropdownStatus,
		} = this.props;
		let cityDisplayName = '';
		if (currentCity) {
			cityDisplayName = currentCity?.displayName;
		}
		const {
			universalInputValue,
			isUniversalSearchInputFocused,
			searchEfficacyExperimentVariant,
			isFetchingCityResults,
			isFetchingCollectionsResults,
			isFetchingExperiencesResults,
			isPlaceholderAnimationTracked,
		} = this.state;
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
		(this as any).showCloseByCities = showCloseByCities;
		(this as any).showRecentSearches = showRecentSearches;

		const searchPageUrl = `${
			lang ? `/${lang}` : ''
		}/search?q=${universalInputValue}&c=${getWebPathString(
			cityDisplayName,
		)}`;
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
		const isLeftLayout = searchLocation === SEARCH_LOCATION.LEFT;
		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;

		return (
			<StyledUniversalSearchStrip
				$leftLayout={isLeftLayout}
				// @ts-expect-error
				ref={this.containerRef}
			>
				<Conditional if={isUniversalSearchInputFocused}>
					<ModalContainer onClick={this.onSearchFocusOut} />
				</Conditional>
				<StyledUniversalSearchWrapper
					$isSearchFocused={isUniversalSearchInputFocused}
					$leftLayout={isLeftLayout}
					className='city-selector-wrapper'
				>
					<Conditional
						if={
							!isUniversalSearchInputFocused &&
							!universalInputValue
						}
					>
						<SearchPlaceholder
							isLeftLayout={isLeftLayout}
							itemFontLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							noTrack
							appMountTime={this.appMountTime}
							isPlaceholderAnimationTracked={
								isPlaceholderAnimationTracked
							}
							// @ts-expect-error
							isParentExperimentVariantResolved={
								searchEfficacyExperimentVariant
							}
							setIsPlaceholderAnimationTracked={
								this.setIsPlaceholderAnimationTracked
							}
						/>
					</Conditional>
					<input
						id='universal-search-input'
						type='search'
						autoComplete='off'
						value={universalInputValue}
						onChange={this.handleUniversalSearchInput}
						onFocus={this.handleCitySearchFocus}
						onKeyDown={this.handleKeyBoardKeys}
						onMouseEnter={this.handleCloseByCities}
						// @ts-expect-error
						ref={this.inputRef}
					/>
					<Conditional if={!universalInputValue}>
						<SmallSearchIconSvg
							onClick={this.handleCitySearchFocus}
							className={'search-helper-icon'}
						/>
					</Conditional>
					<Conditional if={universalInputValue}>
						<CloseSVGIcon
							onClick={this.handleClearInput}
							className={'search-helper-icon close-icon'}
						/>
					</Conditional>
				</StyledUniversalSearchWrapper>

				<Conditional
					if={
						searchBarDropdownStatus === searchLocation &&
						isUniversalSearchInputFocused
					}
				>
					<UniversalSearchResultsDropdown
						$leftLayout={isLeftLayout}
						$isSearchFocused={isUniversalSearchInputFocused}
						className={'universal-dropdown-container'}
					>
						<Conditional if={showCloseByCities}>
							<SearchResults
								// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
								title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
								results={getDetailedCityData(
									closeByCityCodes,
									citiesMap,
								)}
								numberOfResults={3}
								isNearBy
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>

						<Conditional if={showRecentSearches}>
							<SearchResults
								// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
								title={strings.CITY_SEARCH_PAGE.RECENT_SEARCHES}
								results={recentCitySearches}
								numberOfResults={5}
								isRecentSearches
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>
						<Conditional if={universalInputValue.length}>
							<SearchResults
								// @ts-expect-error
								title={strings.SEARCH_RESULTS}
								results={combinedSearchResults}
								numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
								isNearBy={false}
								isSearchResults={true}
								handleResultsClick={this.handleResultsClick}
								searchLocation={searchLocation}
								isTreatment={isTreatment}
							/>
						</Conditional>
						<Conditional if={showSearchResultsPageLink}>
							<Link
								as={searchPageUrl}
								href={searchPageUrl}
								passHref
							>
								<SearchResultLinks
									className='result-link-desktop'
									onClick={() =>
										this.handleResultsClick({
											searchType:
												ANALYTICS_PROPERTIES.SEARCH_QUERY,
										})
									}
								>
									<div className={'search-item-container'}>
										<LSpan className='search-text'>
											{
												strings.STICKY_FOOTER.HEADING
													.SEARCH
											}
										</LSpan>
										<LSpan className='query-text'>
											{universalInputValue}
										</LSpan>
									</div>
									<Arrow />
								</SearchResultLinks>
							</Link>
						</Conditional>
						<Conditional if={noResultsFound}>
							<NoSearchResults />
						</Conditional>
					</UniversalSearchResultsDropdown>
				</Conditional>
			</StyledUniversalSearchStrip>
		);
	}
}

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCity: getCurrentCity(state),
	hsid: getSandboxID(state),
});

const UniversalSearch = connect(mapStateToProps)(UniversalSelectorElements);

export default UniversalSearch;
