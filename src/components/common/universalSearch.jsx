/* Node Dependencies */
import { getFontDetailsByLabel } from '@headout/aer';
import classNames from 'classnames';
import Router from 'next/router';
import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import styled, { css } from 'styled-components';
import Link from 'next/link';

/* Utilities */
import { getAlgoliaIndexSetting } from 'Utils/algoliaUtils';
import { trackEvent } from 'Utils/analytics';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { debounce, scrollElementToBelowDesktopHeader } from 'Utils/gen';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getSandboxID,
	getUser,
} from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Components/Containers */
import SearchResults from 'Components/common/searchResults';
import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

/* Assets */
import { SmallSearchIconSvg } from 'Assets/svg/feedPage';

/* Typography */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

/* Constants */
import {
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	SEARCHBAR_TYPES,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Styled Components */
const UniversalSearchStripExperiment_Styles = css`
	top: unset;
	justify-content: flex-start;
	margin-top: 3.2rem;

	.city-selector-wrapper {
		height: 5.2rem;
		border-radius: 0.8rem;

		.location-pin-icon {
			width: 2rem;
			height: 2rem;
		}

		input {
			&::placeholder {
				color: ${colors.GREY_DS.G4};
			}
		}

		.search-button-container {
			right: 0;
			border-radius: 0 0.8rem 0.8rem 0;

			.search-icon {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)}
			}
		}
	}

	:not(.mid-location) {
		margin-top: 0;

		.city-selector-wrapper {
			background: ${colors.GREY_DS.G8};
			border: 1px solid ${colors.GREY_DS.G6};

			.location-pin-icon {
				width: 2rem;
				height: 2rem;
			}

			input {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

				&::placeholder {
					color: ${colors.GREY_DS.G4};
				}
			}
		}

		&:focus-within {
			.city-selector-wrapper {
				border: 1px solid ${colors.GREY_DS.G5};
			}
		}
	}
`;

const UniversalSearchStripStyled = styled.div`
	position: relative;
	display: flex;
	justify-content: center;
	height: 6.4rem;
	top: -2.4rem;
	z-index: 10;
	margin: 0 0 0.8rem;
	border-radius: 1.2rem;

	.top-modified {
		top: 6.4rem !important;
	}

	:not(.mid-location) {
		top: 0.4rem;

		.city-selector-wrapper {
			margin: auto;
			height: 4.8rem;
			width: 40.8rem;
			box-shadow: none;
			border-radius: 0.8rem;
			border: 1px solid ${colors.GREY['E2']};

			input {
				width: 80%;
				margin-left: 0.8rem;

				&::placeholder {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
				}
			}

			.location-pin-icon {
				width: 1.6rem;
				height: 1.6rem;
			}
		}

		.universal-dropdown-container {
			top: 5.6rem;
		}
	}

	${({ $isTreatment }) =>
		$isTreatment && UniversalSearchStripExperiment_Styles}
`;

const UniversalSearchWrapper = styled.div`
	border-radius: 1.2rem;
	background: ${colors.WHITE};
	height: 6.4rem;
	padding-left: 0.4rem;
	padding: 0 0.6rem 0 0;
	width: 40.8em;
	box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);
	width: 58.8rem;
	position: relative;
	display: flex;
	align-items: center;

	.location-pin-icon {
		width: 2.4rem;
		height: 2.4rem;
		margin-left: 1.6em;
	}

	input {
		width: 70%;
		margin-left: 0.8rem;
		height: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		color: ${colors.GREY['44']};
		background: inherit;

		&::placeholder {
			color: ${colors.GREY['9F']};
		}

		&:focus {
			outline: none;

			&::placeholder {
				color: ${colors.GREY['9F']};
			}
		}
	}
`;

const UniversalSearchResultsDropdown = styled.div`
	position: absolute;
	top: 7.2rem;
	left: 0;
	right: 0rem;
	width: ${props =>
		props.pageType === PAGE_TYPE.CITIES ? '38.4em' : '58.8em'};
	border-radius: 0.8em;
	background: ${colors.WHITE};
	z-index: 99;
	padding: 1.6em 0 1.2em 0;
	filter: drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1))
		drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1));

	&.top-modified {
		top: 7.2rem;
	}

	${props => (props.pageType === PAGE_TYPE.CITIES ? 'right: 0;' : '')}
`;

export const NoResultsSection = styled.div`
	display: flex;
	align-items: center;
	padding: 1.6em;
	cursor: pointer;

	&:hover {
		background: ${colors.GREY['F8']};
	}

	.digital-icon {
		width: 1.6em;
		height: 1.6em;
		margin-right: 0.8em;
	}

	.explore-dex-text {
		font-size: 1.4em;
		font-family: ${fonts.HALYARD.DISPLAY};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['88']};
		line-height: 1.14em;
	}

	.mobile-search {
		padding-top: 4em;
	}
`;

const SearchContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 12.7rem;
	height: 5.2rem;
	background-color: ${colors.PURPS};
	border-radius: 6px;
	position: absolute;
	right: 0.5rem;
	cursor: pointer;
	transition: all 0.3s ease-in-out;

	span.search-icon {
		margin-top: -0.1rem;
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}

	&:hover {
		box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
	}
`;

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 4px;
		max-width: fit-content;
	}

	&.city-link-desktop {
		padding: 0.8rem 1.6rem;
		font-size: 1rem;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	&.city-link {
		padding: 0.8rem 1.6rem;
		font-size: 1rem;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 4.4rem;
		height: 4.4rem;
		border: 1px solid ${colors.GREY.E2};
		background-color: ${colors.GREY.F8};
		border-radius: 0.4rem;
		flex-shrink: 0;

		svg {
			width: 1.8rem;
			height: 1.8rem;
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
			font-size: 1.4em;
			font-family: ${fonts.HALYARD.DISPLAY};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};
			line-height: 1.2857142857em;

			&.query-text {
				word-break: break-all;
				display: -webkit-box;
				-webkit-line-clamp: 1;
				-webkit-box-orient: vertical;
				overflow: hidden;
			}
		}

		.search-text {
			color: ${colors.GREY['88']};
			margin-right: 0.4em;
		}
	}
`;

const TOP_DESTINATIONS = 'Top Destinations';
const RECENTLY_SEARCHED = 'Recently Searched';
class UniversalSelectorElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		currentPage: PropTypes.string,
		onCitySelected: PropTypes.func,
		shallNotTransit: PropTypes.bool,
		location: PropTypes.object,
		handleSearchBarDropdown: PropTypes.func,
		searchBarDropdownStatus: PropTypes.string,
		autoScrollOnFocus: PropTypes.bool,
	};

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
	};
	containerRef = React.createRef();

	sendAnalyticsEvent = ({ query, loadTime }) => {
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

	componentDidMount() {
		this.getSearchExperimentVariant();
	}

	componentDidUpdate(prevProps, prevState) {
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
			this.trackSearchLoadedEvent({
				searchAdoptionExperimentVariant: variant,
			});
		}
	};

	trackSearchLoadedEvent({ searchAdoptionExperimentVariant }) {
		const { searchLocation } = this.props;
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;
		if (isTreatment) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.SEARCH_ADOPTION,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
					searchLocation === SEARCH_LOCATION.TOP
						? SEARCHBAR_TYPES.NAVBAR_SEARCH
						: SEARCHBAR_TYPES.MAIN_SEARCH,
			});
		}
	}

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
							getAlgoliaIndexSetting(
								['name', 'summary', 'highlights'],
								2,
								false,
							),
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

	handleCitySearchFocus = () => {
		const {
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchLocation,
			autoScrollOnFocus,
		} = this.props;
		this.setState({
			isUniversalSearchInputFocused: true,
		});
		if (autoScrollOnFocus)
			scrollElementToBelowDesktopHeader(this.containerRef.current, 5);
		let initialState;
		if (this.showCloseByCities) {
			initialState = TOP_DESTINATIONS;
		} else if (this.showRecentSearches) {
			initialState = RECENTLY_SEARCHED;
		}
		handleSearchBarDropdown({
			searchLocation,
			initialState,
			placement: searchLocation,
		});
		if (setFetchNearbyCities) {
			setFetchNearbyCities();
		}
	};

	handleCloseByCities = () => {
		const { setFetchNearbyCities } = this.props;
		if (setFetchNearbyCities) {
			setFetchNearbyCities();
		}
	};

	handleClickOutside = () => {
		this.setState({
			isUniversalSearchInputFocused: false,
		});
	};

	handleSearchButton = (searchPageUrl, isKeyboard = false) => {
		const { universalInputValue } = this.state;
		this.handleResultsClick({
			searchType: isKeyboard
				? ANALYTICS_PROPERTIES.ENTER_KEY
				: ANALYTICS_PROPERTIES.SEARCH_BUTTON,
		});
		if (searchPageUrl && universalInputValue) Router.push(searchPageUrl);
	};

	handleResultsClick = ({ rank = null, searchType, resultTitle = null }) => {
		//city , collection, product, 'Search Button', 'Search Query', 'Enter Key'
		let suggestionType = searchType;
		const { searchLocation } = this.props;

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
			[ANALYTICS_PROPERTIES.SUGGESTION_TYPE]: suggestionType,
			Query: this.state.universalInputValue,
			Ranking: rank,
			[ANALYTICS_PROPERTIES.SUGGESTION_STATE]:
				resultTitle || ANALYTICS_PROPERTIES.USER_QUERY,
			[ANALYTICS_PROPERTIES.PLACEMENT]: searchLocation,
		});
	};

	handleKeyBoardKeys = event => {
		const { which } = event;
		const { hoveredItem } = this.state;
		const searchDropdownItems =
			document.querySelectorAll('.city-link-desktop');
		let newHoveredItem = hoveredItem;
		const currentHoveredElement = document.querySelectorAll(
			'.city-link-desktop.hovered',
		);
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
		} else if (which === 13) {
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
				currentDropdownItem.click();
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

	render() {
		const {
			searchLocation,
			lang,
			closeByCityCodes,
			citiesMap,
			currentCity,
			searchBarDropdownStatus,
			currentPage,
		} = this.props;
		let cityDisplayName = '';
		if (currentCity) {
			cityDisplayName = currentCity?.displayName;
		}
		const {
			universalInputValue,
			isUniversalSearchInputFocused,
			searchAdoptionExperimentVariant,
		} = this.state;
		const citySearchDropdownClass = classNames({
			'top-modified': searchLocation === SEARCH_LOCATION.MID,
			'universal-dropdown-container': true,
		});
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
		const locationPinClass = classNames({
			'location-pin-icon': true,
		});
		this.showCloseByCities = showCloseByCities;
		this.showRecentSearches = showRecentSearches;

		const searchPageUrl = `${
			lang ? `/${lang}` : ''
		}/search?q=${universalInputValue}&c=${getWebPathString(
			cityDisplayName,
		)}`;
		const universalSearchStripClassName = classNames({
			'universal-search-strip': true,
			'mid-location': searchLocation === SEARCH_LOCATION.MID,
		});
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;
		const isErrorPage = currentPage === PAGE_TYPE.ERROR;

		if (!searchAdoptionExperimentVariant) return null;

		return (
			<UniversalSearchStripStyled
				className={universalSearchStripClassName}
				$isTreatment={isTreatment && !isErrorPage}
			>
				<UniversalSearchWrapper
					className='city-selector-wrapper'
					ref={this.containerRef}
				>
					<SmallSearchIconSvg className={locationPinClass} />
					<input
						id='universal-search-input'
						className='universal-search-input-field'
						type='search'
						autoComplete='off'
						value={universalInputValue}
						onChange={this.handleUniversalSearchInput}
						placeholder={strings.CITY_SEARCH_PAGE.HEADING}
						onFocus={this.handleCitySearchFocus}
						onKeyDown={this.handleKeyBoardKeys}
						onMouseEnter={this.handleCloseByCities}
					/>
					<Conditional if={searchLocation === SEARCH_LOCATION.MID}>
						<SearchContainer
							className={'search-button-container'}
							onClick={() =>
								this.handleSearchButton(searchPageUrl)
							}
						>
							<span className={'search-icon'}>
								{strings.STICKY_FOOTER.HEADING.SEARCH}
							</span>
						</SearchContainer>
					</Conditional>
					<Conditional
						if={
							searchBarDropdownStatus === searchLocation &&
							isUniversalSearchInputFocused
						}
					>
						<UniversalSearchResultsDropdown
							className={citySearchDropdownClass}
						>
							<Conditional if={showCloseByCities}>
								<SearchResults
									title={
										strings.CITY_SEARCH_PAGE.CLOSE_CITIES
									}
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
							<Conditional if={showRecentSearches}>
								<SearchResults
									title={
										strings.CITY_SEARCH_PAGE.RECENT_SEARCHES
									}
									results={recentCitySearches}
									numberOfResults={5}
									isRecentSearches={true}
									handleResultsClick={this.handleResultsClick}
									searchLocation={searchLocation}
								/>
							</Conditional>
							{universalInputValue.length > 0 ? (
								<SearchResults
									title={null}
									results={this.getCombinedResults()}
									numberOfResults={5}
									isNearBy={false}
									isSearchResults={true}
									handleResultsClick={this.handleResultsClick}
									searchLocation={searchLocation}
								/>
							) : null}
							<Conditional if={universalInputValue}>
								<Link
									as={searchPageUrl}
									href={searchPageUrl}
									passHref
								>
									<SearchResultLinks
										className='city-link-desktop'
										href={searchPageUrl}
										onClick={() =>
											this.handleResultsClick({
												searchType:
													ANALYTICS_PROPERTIES.SEARCH_QUERY,
											})
										}
									>
										<div className={'icon-container'}>
											<SmallSearchIconSvg className='digital-icon' />
										</div>
										<div
											className={'search-item-container'}
										>
											<h2 className='input-text search-text '>
												{
													strings.STICKY_FOOTER
														.HEADING.SEARCH
												}
											</h2>
											<h2 className='input-text query-text'>
												{universalInputValue}
											</h2>
										</div>
									</SearchResultLinks>
								</Link>
							</Conditional>
							<Conditional if={false}>
								<NoResultsSection className='explore-digital-experiences-section'>
									<span className='explore-dex-text'>
										{strings.CITY_SEARCH_PAGE.SEARCHING}
									</span>
								</NoResultsSection>
							</Conditional>
						</UniversalSearchResultsDropdown>
					</Conditional>
				</UniversalSearchWrapper>
			</UniversalSearchStripStyled>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCity: getCurrentCity(state),
	currentPage: getCurrentPage(state),
	user: getUser(state),
	hsid: getSandboxID(state),
});

const UniversalSearch = connect(mapStateToProps)(
	enhanceWithClickOutside(UniversalSelectorElements),
);

export default UniversalSearch;
