/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import withCookies from 'HOC/withCookies';
import Image from 'Components/common/image';
import Conditional from 'Components/common/conditional';
import {
	NoResultsSection,
	ResultSectionHeading,
	ResultsItem,
} from 'Components/common/universalSearch';

/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';

/* Constants */
import { strings } from 'Constants/strings';
import { SEARCH_ENTITY_TYPE, SEARCH_LOCATION } from 'Constants/constants';

/* Assets */
import {
	CloseSVGIcon,
	CollectionsSvg,
	LocationPinSVG,
	SmallSearchIconSvg,
} from 'Assets/svg/feedPage';

/* Utilities */
import {
	getAllCollectionIds,
	getCollectionsMap,
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCity,
	getDiscoverableCityCodes,
	getHost,
	getUser,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { getAlgoliaIndexSetting } from 'Utils/algoliaUtils';
import { truncateToWord } from 'Utils/stringUtils';
import {
	getCityCountryName,
	getDetailedCityData,
	getRecentEntitiesFromLocalStore,
} from 'Utils/cityUtils';
import { getDetailedCollectionData } from 'Utils/categoryUtils';
import { getWebPathString } from 'Utils/urlUtils';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const UniversalSearchWrapper = styled.div`
	padding-bottom: 6.2em;

	.fixed-container {
		width: 100%;
		position: fixed;
		top: 0;
		z-index: 100000;
		background: ${colors.WHITE};
	}
`;

const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 1.6em 1.6em 0 1.6em;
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
	border-radius: 0.4em;
	background: ${colors.WHITE};
	width: calc(100vw - 3.2em);
	transition: width 3s linear;

	&.focused-input {
		border: 1px solid ${colors.GREY['66']};
	}

	input {
		width: calc(100vw - 8em);
		height: 100%;
		margin-left: 0.75em;
		font-size: 1.6em;
		line-height: 1em;
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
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
	margin-top: 3.2em;
`;

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4em;
		max-width: fit-content;
	}

	&.city-link {
		padding: 1em 1.6em;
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
			font-size: 1.6em;
			font-family: ${fonts.HALYARD.DISPLAY};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};
			line-height: 1.2857142857em;
		}

		.country-name {
			margin-top: 0.4em;
			font-size: 1.1em;
			font-family: ${fonts.HALYARD.TEXT};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['88']};
			line-height: 1.0909090909em;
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

const ImagePlaceholderBlock = styled.div`
	width: 4.4em;
	height: 4.4em;
	background-color: ${colors.GREY.E2};
	border-radius: 0.4em;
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
	};

	sendAnalyticsEvent = () => {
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
			Placement: SEARCH_LOCATION.TOP,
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
	}

	handleResultsClick = searchType => {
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
	};

	handleUniversalSearchInput = e => {
		this.setState(
			{
				universalInputValue: e.target.value,
			},
			() => {
				const { universalInputValue } = this.state;
				const {
					citySearchIndex,
					productSearchIndex,
					collectionSearchIndex,
				} = this.props;
				if (universalInputValue.length > 0) {
					this.setState(
						{
							isFetchingCityResults: true,
							isFetchingCollectionsResults: true,
							isFetchingExperiencesResults: true,
						},
						() => {
							citySearchIndex
								.search(
									universalInputValue,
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
									universalInputValue,
									getAlgoliaIndexSetting(['name'], 2, false),
								)
								.then(({ hits }) => {
									this.setState({
										topProductSearchCodeResults: hits,
										isFetchingExperiencesResults: true,
									});
								});

							collectionSearchIndex
								.search(
									universalInputValue,
									getAlgoliaIndexSetting(
										['displayName'],
										2,
										false,
									),
								)
								.then(({ hits }) => {
									this.setState({
										topCollectionsSearchCodeResults: hits,
										isFetchingCollectionsResults: true,
									});
								});
						},
					);
				}
			},
		);
		this.sendAnalyticsEvent();
	};

	handleCitySearchFocus = () => {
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
		const combinedResults = [
			...topCitySearchCodeResults,
			...topProductSearchCodeResults,
			...topCollectionsSearchCodeResults,
		];
		combinedResults.forEach(results => {
			const { cityCode, urlSlugs, neighbourhood, id, cityName } = results;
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
		isTopCollections,
	}) => {
		const { lang, citiesMap } = this.props;
		const resultSectionClassName = classNames({
			'nearby-cities-section': isNearBy,
			'search-result-section': isSearchResults,
			'top-collection-section': isTopCollections,
		});
		const resultsData = isSearchResults
			? this.getCombinedResults()
			: results;
		return (
			<ResultSection className={resultSectionClassName}>
				<Conditional if={title}>
					<ResultSectionHeading>{title}</ResultSectionHeading>
				</Conditional>
				<ResultsItem>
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
							} = result;
							let countryName;
							let recentSearchDisplayName;
							let recentSearchCountryName;
							let recentSearchCityAndCountryName;
							let recentSearchCityAs;
							if (
								isRecentSearches &&
								citiesMap &&
								citiesMap.size > 0
							) {
								recentSearchDisplayName = citiesMap.getIn([
									cityCode,
									'displayName',
								]);
								recentSearchCountryName = citiesMap.getIn([
									cityCode,
									'country',
									'displayName',
								]);
								recentSearchCityAs = citiesMap.getIn([
									cityCode,
									'urlSlugs',
									lang ? lang.toUpperCase() : 'EN',
								]);
								if (searchType === 'city') {
									recentSearchCityAndCountryName = recentSearchCountryName;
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
									searchTypeIcon = <LocationPinSVG />;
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
											url={imageUrl}
											width={44}
											height={44}
											alt={displayName || name}
											render={true}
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
									searchTypeIcon = <LocationPinSVG />;
									break;
							}
							if (isNearBy) {
								pageLinkAs = citiesMap.getIn([
									cityCode,
									'urlSlugs',
									lang ? lang.toUpperCase() : 'EN',
								]);
								pageLinkHref = `/[lang]/cities/[city]?city=${getWebPathString(
									displayName || recentSearchDisplayName,
								)}&lang=${lang ? lang : 'en'}`;
							}
							if (isTopCollections) {
								searchTypeIcon = <CollectionsSvg />;
								pageLinkHref = `/[lang]/collection/[id]?id=${id}&lang=${
									lang ? lang : 'en'
								}`;
								pageLinkAs =
									urlSlugs &&
									urlSlugs.getIn([
										lang ? lang.toUpperCase() : 'EN',
									]);
							}
							return (
								<Link
									as={pageLinkAs}
									href={pageLinkHref}
									passHref
									key={`${searchType}_${
										displayName || name
									}_${id || cityCode}`}
								>
									<SearchResultLinks
										className='city-link'
										key={`${searchType}_${
											displayName || name
										}_${id || cityCode}`}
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
													70,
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
			universalInputValue,
			isUniversalSearchInputFocused,
			isFetchingCityResults,
			isFetchingCollectionsResults,
			isFetchingExperiencesResults,
			topCitySearchCodeResults,
			topProductSearchCodeResults,
			topCollectionsSearchCodeResults,
		} = this.state;
		const {
			citiesMap,
			closeByCityCodes,
			lang,
			currentCity,
			collectionsMap,
			collectionIds,
		} = this.props;
		let cityDisplayName = '';
		if (currentCity) {
			cityDisplayName = currentCity.get('displayName');
		}
		const recentCitySearches = getRecentEntitiesFromLocalStore();
		const showCloseByCities =
			closeByCityCodes &&
			closeByCityCodes.size > 0 &&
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
		const searchInputContainerClass = classNames({
			'focused-input': isUniversalSearchInputFocused,
		});
		const searchPageUrl = `${
			lang ? `/${lang}` : ''
		}/search?c=${getWebPathString(
			cityDisplayName,
		)}&q=${universalInputValue}`;
		return (
			<UniversalSearchWrapper>
				<div className='fixed-container'>
					<SearchBoxWrapper>
						<SearchInputContainer
							className={searchInputContainerClass}
						>
							<SearchIcon>
								<SmallSearchIconSvg />
							</SearchIcon>
							<input
								type='search'
								autoComplete='off'
								value={universalInputValue}
								onChange={this.handleUniversalSearchInput}
								placeholder={strings.CITY_SEARCH_PAGE.HEADING}
								onFocus={this.handleCitySearchFocus}
								onBlur={this.handleCitySearchBlur}
							/>
						</SearchInputContainer>
						<Conditional if={isUniversalSearchInputFocused}>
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
						<Conditional if={showCloseByCities}>
							{this.renderSearchResults({
								title: strings.TOP_COLLECTIONS,
								results: getDetailedCollectionData(
									collectionIds,
									collectionsMap,
								),
								numberOfResults: 5,
								isNearBy: true,
								isRecentSearches: true,
								isTopCollections: true,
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
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={universalInputValue}>
					<SearchResultsWrapper>
						{this.renderSearchResults({
							tittle: null,
							numberOfResults: 5,
							isNearBy: false,
							isSearchResults: true,
						})}
					</SearchResultsWrapper>
				</Conditional>
				<Conditional if={universalInputValue}>
					<SearchResultLinks
						className='city-link'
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
});

const mapDispatchToProps = dispatch => ({
	onCitySelected({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const connectUniversalSearch = connect(mapStateToProps, mapDispatchToProps);

const UniversalSearch = connectUniversalSearch(
	withCookies(UniversalSearchElements),
);

export default UniversalSearch;
