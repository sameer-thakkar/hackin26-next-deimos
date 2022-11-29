/* Node Dependencies */
import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { getWebPathString } from 'Utils/urlUtils';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getUser,
} from 'Utils/stateUtils';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { getAlgoliaIndexSetting } from 'Utils/algoliaUtils';
import { truncateToWord } from 'Utils/stringUtils';
import { trackEvent } from 'Utils/analytics';
import { debounce, scrollElementToBelowDesktopHeader } from 'Utils/gen';

/* Components/Containers */
import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import Image from 'Components/common/image';

/* Constants */
import { strings } from 'Constants/strings';
import {
	PAGE_TYPE,
	SEARCH_ENTITY_TYPE,
	SEARCH_LOCATION,
} from 'Constants/constants';

/* Assets */
import {
	CollectionsSvg,
	LocationSvg,
	SmallSearchIconSvg,
} from 'Assets/svg/feedPage';

/* Typography */
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const UniversalSearchWrapper = styled.div`
	border-radius: 1.2rem !important;
	background: ${colors.WHITE} !important;
	height: 6.4rem !important;
	padding-left: 0.4rem !important;

	.location-pin-icon {
		width: 2.4rem;
		height: 2.4rem;
		margin-left: 1.6em;
	}

	input {
		width: 70% !important;
		margin-left: 0.8rem;
		height: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		color: ${colors.GREY['44']};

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

	${props => (props.pageType === PAGE_TYPE.CITIES ? 'right: 0' : '')}
`;

const ResultSection = styled.div`
	display: flex;
	flex-direction: column;
`;

export const ResultSectionHeading = styled.div`
	color: ${colors.GREY['66']};
	margin: 0.6666666667em 1.3333333333em;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
`;

export const ResultsItem = styled.div`
	display: flex;
	flex-direction: column;

	.city-link-desktop {
		padding: 0.8em 1.6em;
		font-size: 10px;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	.city-link {
		padding: 0.8em 1.6em;
		font-size: 10px;
	}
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

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4em;
		max-width: fit-content;
	}

	&.city-link-desktop {
		padding: 0.8em 1.6em;
		font-size: 10px;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	&.city-link {
		padding: 0.8em 1.6em;
		font-size: 10px;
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
		}

		.search-text {
			color: ${colors.GREY['88']};
			margin-right: 0.4em;
		}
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

const ImagePlaceholderBlock = styled.div`
	width: 4.4em;
	height: 4.4em;
	background-color: ${colors.GREY.E2};
	border-radius: 0.4em;
`;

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
		isUniversalSearchInputFocused: true,
		isFetchingCityResults: false,
		isFetchingCollectionsResults: false,
		isFetchingExperiencesResults: false,
		topCitySearchCodeResults: [],
		topProductSearchCodeResults: [],
		topCollectionsSearchCodeResults: [],
		hoveredItem: 0,
	};
	containerRef = React.createRef();

	sendAnalyticsEvent = () => {
		const { searchLocation } = this.props;
		const {
			universalInputValue,
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
		} = this.state;
		const numOfSuggestions =
			topCitySearchCodeResults.length +
			topProductSearchCodeResults.length +
			topCollectionsSearchCodeResults.length;
		trackEvent({
			eventName: 'Search Suggestions Viewed',
			Placement: searchLocation,
			'Numbers of Suggestions': numOfSuggestions,
			Query: universalInputValue,
		});
	};

	componentDidUpdate(prevProps, prevState, snapshot) {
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
			this.sendAnalyticsEvent();
		}

		if (prevState.universalInputValue !== this.state.universalInputValue) {
			this.debouncedFetchSuggestions(this.state.universalInputValue);
		}
	}
	componentWillUnmount() {
		this.debouncedFetchSuggestions.cancel();
	}

	fetchSuggestions = query => {
		const { citySearchIndex, productSearchIndex, collectionSearchIndex } =
			this.props;
		if (query.length > 0) {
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
	debouncedFetchSuggestions = debounce(this.fetchSuggestions, 250);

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
		handleSearchBarDropdown(searchLocation);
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

	handleSearchButton = searchPageUrl => {
		const { universalInputValue } = this.state;
		if (searchPageUrl && universalInputValue) Router.push(searchPageUrl);
	};

	handleResultsClick = searchType => {
		const { handleSearchBarDropdown } = this.props;
		let entityType = SEARCH_ENTITY_TYPE.EXPERIENCE;
		switch (searchType) {
			case 'city':
				entityType = SEARCH_ENTITY_TYPE.CITY;
				break;
			case 'collections':
				entityType = SEARCH_ENTITY_TYPE.COLLECTION;
				break;
			case 'product':
				entityType = SEARCH_ENTITY_TYPE.EXPERIENCE;
				break;
			default:
				entityType = SEARCH_ENTITY_TYPE.EXPERIENCE;
				break;
		}
		trackEvent({
			eventName: 'Search Results Clicked',
			'Result Type': entityType,
			Placement: 'Suggestions',
			Query: this.state.universalInputValue,
		});
		handleSearchBarDropdown(SEARCH_LOCATION.NONE);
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
				this.handleSearchButton(searchPageUrl);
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
		const combinedResults = [
			...topCitySearchCodeResults,
			...topProductSearchCodeResults,
			...topCollectionsSearchCodeResults,
		];
		combinedResults.forEach(results => {
			const {
				cityCode,
				urlSlugs,
				neighbourhood,
				id,
				cityName,
				displayName,
				name,
			} = results;
			const type = urlSlugs
				? 'city'
				: neighbourhood
				? 'product'
				: 'collections';
			let pageHref;
			let countryAndCityDescription;
			const countryName = getCityCountryName(citiesMap, cityCode);
			switch (type) {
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
			results.searchType = type;
			results.key = `${type}_${displayName || name}_${id || cityCode}`;
		});
		return combinedResults;
	};

	renderSearchResults = ({
		title,
		results,
		numberOfResults,
		isNearBy,
		isSearchResults,
		isRecentSearches,
	}) => {
		const { lang, citiesMap } = this.props;
		const resultSectionClassName = classNames({
			'nearby-cities-section': isNearBy,
			'search-result-section': isSearchResults,
		});
		const resultsData = isSearchResults
			? this.getCombinedResults()
			: results;
		return (
			<ResultSection className={resultSectionClassName}>
				<Conditional if={title}>
					<ResultSectionHeading>{title}</ResultSectionHeading>
				</Conditional>
				<ResultsItem data-qa-marker='results-item'>
					{resultsData &&
						resultsData.map((result, index) => {
							if (index >= numberOfResults) return;
							const {
								cityCode,
								displayName,
								name,
								pageAsPath,
								countryAndCityDescription,
								searchType,
								country,
								id,
								urlSlugs,
								imageUrl,
								urlSlug,
								key,
							} = result;
							let countryName;
							let recentSearchDisplayName;
							let recentSearchCountryName;
							let recentSearchCityAndCountryName;
							let recentSearchCityAs;
							if (
								isRecentSearches &&
								citiesMap &&
								Object.keys(citiesMap).length > 0
							) {
								recentSearchDisplayName =
									citiesMap?.[cityCode]?.displayName;
								recentSearchCountryName =
									citiesMap?.[cityCode]?.country?.displayName;
								recentSearchCityAs =
									citiesMap?.[cityCode]?.urlSlugs?.[
										lang ? lang.toUpperCase() : 'EN'
									];
								if (searchType === 'city') {
									recentSearchCityAndCountryName =
										recentSearchCountryName;
								} else {
									recentSearchCityAndCountryName = `${recentSearchDisplayName}, ${recentSearchCountryName}`;
								}
							}
							if (!countryAndCityDescription && country) {
								const { displayName } = country;
								countryName = displayName;
							}
							let searchTypeIcon;
							let pageLinkHref;
							let pageLinkAs;
							switch (searchType) {
								case 'city':
									searchTypeIcon = <LocationSvg />;
									pageLinkHref = `/[lang]/cities/[city]?city=${getWebPathString(
										displayName || recentSearchDisplayName,
									)}&lang=${lang ? lang : 'en'}`;
									pageLinkAs = isRecentSearches
										? recentSearchCityAs
										: urlSlugs &&
										  urlSlugs[
												lang ? lang.toUpperCase() : 'EN'
										  ];
									break;
								case 'collections':
									searchTypeIcon = <CollectionsSvg />;
									pageLinkHref = `/[lang]/collection/[id]?id=${id}&lang=${
										lang ? lang : 'en'
									}`;
									pageLinkAs = isRecentSearches
										? pageAsPath
										: urlSlug;
									break;
								case 'product':
									searchTypeIcon = imageUrl ? (
										<Image
											className='city-image'
											src={imageUrl}
											width={44}
											height={44}
											alt={displayName || name}
											priority
										/>
									) : (
										<ImagePlaceholderBlock />
									);

									pageLinkHref = `/[lang]/tour/[id]?id=${id}&lang=${
										lang ? lang : 'en'
									}`;
									pageLinkAs = isRecentSearches
										? pageAsPath
										: urlSlug;
									break;
								default:
									searchTypeIcon = <LocationSvg />;
									break;
							}
							if (isNearBy) {
								pageLinkAs = citiesMap?.[cityCode]?.urlSlugs
									?.lang
									? lang.toUpperCase()
									: 'EN';
								pageLinkHref = `/[lang]/cities/[city]?city=${getWebPathString(
									displayName || recentSearchDisplayName,
								)}&lang=${lang ? lang : 'en'}`;
							}

							return (
								<Link
									as={pageLinkAs}
									href={pageLinkHref}
									passHref
									key={
										key ||
										`${searchType}_${displayName || name}_${
											id || cityCode
										}`
									}
								>
									<SearchResultLinks
										className='city-link-desktop'
										onClick={() =>
											this.handleResultsClick(searchType)
										}
									>
										<div className={'icon-container'}>
											{searchTypeIcon}
										</div>
										<div className='city-description'>
											<h2 className='city-name'>
												{`${truncateToWord(
													displayName ||
														name ||
														recentSearchDisplayName,
													65,
												)}`}
											</h2>
											<h2 className='country-name'>
												{countryAndCityDescription ||
													countryName ||
													recentSearchCityAndCountryName}
											</h2>
										</div>
									</SearchResultLinks>
								</Link>
							);
						})}
				</ResultsItem>
			</ResultSection>
		);
	};

	render() {
		const {
			searchLocation,
			lang,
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
			isFetchingCityResults,
			isFetchingCollectionsResults,
			isFetchingExperiencesResults,
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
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
		const doesUniversalSearchResultExists = !!(
			(topCitySearchCodeResults && topCitySearchCodeResults.length > 0) ||
			(topProductSearchCodeResults &&
				topProductSearchCodeResults.length > 0) ||
			(topCollectionsSearchCodeResults &&
				topCollectionsSearchCodeResults.length > 0)
		);
		const isFetchingResults =
			isFetchingCityResults &&
			isFetchingCollectionsResults &&
			isFetchingExperiencesResults;
		const locationPinClass = classNames({
			'location-pin-icon': true,
		});

		const searchPageUrl = `${
			lang ? `/${lang}` : ''
		}/search?q=${universalInputValue}&c=${getWebPathString(
			cityDisplayName,
		)}`;
		return (
			<UniversalSearchWrapper
				className='city-selector-wrapper'
				ref={this.containerRef}
			>
				<SmallSearchIconSvg className={locationPinClass} />
				<input
					id='universal-search-input'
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
						onClick={() => this.handleSearchButton(searchPageUrl)}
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
							{this.renderSearchResults({
								title: strings.CITY_SEARCH_PAGE.CLOSE_CITIES,
								results: getDetailedCityData(
									closeByCityCodes,
									citiesMap,
								),
								numberOfResults: 3,
								isNearBy: true,
							})}
						</Conditional>
						<Conditional if={showRecentSearches}>
							{this.renderSearchResults({
								title: strings.CITY_SEARCH_PAGE.RECENT_SEARCHES,
								results: recentCitySearches,
								numberOfResults: 5,
								isRecentSearches: true,
							})}
						</Conditional>
						{universalInputValue.length > 0
							? this.renderSearchResults({
									title: null,
									numberOfResults: 5,
									isNearBy: false,
									isSearchResults: true,
							  })
							: null}
						<Conditional if={universalInputValue}>
							<SearchResultLinks
								className='city-link-desktop'
								href={searchPageUrl}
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
});
const UniversalSearch = connect(mapStateToProps)(
	enhanceWithClickOutside(UniversalSelectorElements),
);
export default UniversalSearch;
