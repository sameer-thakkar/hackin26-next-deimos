/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { List } from 'immutable';
import classNames from 'classnames';

/* Utilities */
import { getApiString, getQueryObject, getWebPathString } from 'Utils/urlUtils';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getCurrentCityCode,
	getCurrentPage,
	getUser,
	getCloseByCityCodes,
} from 'Utils/stateUtils';
import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';

/* Components/Containers */
import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

/* Constants */
import { strings } from 'Constants/strings';
import { SEARCH_LOCATION, PAGE_TYPE } from 'Constants/constants';

/* Assets */
import { LocationPinSVG, DigitalExperienceIcon } from 'Assets/svg/feedPage';
import { ChevronRight } from 'Assets/svg/productCard';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const CitySelectorWrapper = styled.div`
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 4px !important;
	background: ${colors.WHITE} !important;
	.location-pin-icon {
		width: 1.9661093368em;
		height: 1.6em;
		margin-left: 1.6em;
		&.mid-location {
			width: 1.8212214391em;
			margin-left: 0;
		}
	}

	input {
		width: 100%;
		margin-left: 0.5em;
		font-size: 1.6em;
		line-height: 1em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		&::placeholder {
			color: ${colors.GREY['44']};
		}
		&:focus {
			outline: none;
			&::placeholder {
				color: ${colors.GREY['9F']};
			}
		}
	}

	input[type='search']::-webkit-search-decoration,
	input[type='search']::-webkit-search-cancel-button,
	input[type='search']::-webkit-search-results-button,
	input[type='search']::-webkit-search-results-decoration {
		display: none;
	}
`;

export const CitySearchResultsDropdown = styled.div`
	position: absolute;
	top: ${props => (props.pageType === PAGE_TYPE.CITIES ? '5.6em' : '5.6em')};
	border: 1px solid ${colors.GREY.E2};
	width: ${props =>
		props.pageType === PAGE_TYPE.CITIES ? '38.4em' : '23.3em'};
	box-shadow: 0 0.4em 0.6em rgba(0, 0, 0, 0.08);
	border-radius: 0.4em;
	background: ${colors.WHITE};
	z-index: 99;
	padding: 1.2em 0;
	&.top-modified {
		top: 5.6em;
		right: 0;
	}
	${props => (props.pageType === PAGE_TYPE.CITIES ? 'right: 0' : '')}
`;

export const ResultSection = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 2.4em;
	&.nearby-cities-section {
		margin-top: 1.2em;
	}
	&.search-result-section {
		margin-top: 0;
	}
`;
export const ResultSectionHeading = styled.div`
	font-size: 1.2em;
	font-family: ${fonts.AVENIR};
	font-weight: ${fonts.FONT_WEIGHT.BOLD};
	color: ${colors.GREY['88']};
	line-height: 1.3333333333em;
	margin: 0 1.3333333333em 1.3333333333em 1.3333333333em;
`;
export const ResultsItem = styled.div`
	display: flex;
	flex-direction: column;
	.city-link {
		padding: 1.6em;
		font-size: 10px;
		&:hover {
			background: ${colors.GREY['F8']};
		}
		.city-display-name {
			font-size: 1.4em;
			font-family: ${fonts.AVENIR};
			font-weight: ${fonts.FONT_WEIGHT.LIGHT};
			color: ${colors.GREY['44']};
			line-height: 1.1428571429em;
		}
	}
`;
export const ExploreAllSection = styled.div`
	display: flex;
	align-items: center;
	padding: 1.6em;
	cursor: pointer;
	&:hover {
		background: ${colors.GREY['F8']};
	}
	.chevron-right-icon {
		width: 1.2em;
		height: 1.2em;
		margin-left: 0.4em;
		path {
			stroke: ${colors.BEACH};
		}
	}
	.explore-all-text {
		font-size: 1.4em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
		color: ${colors.BEACH};
		line-height: 1.14em;
	}
`;

export const ExploreDigitalExperienceSection = styled.div`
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
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
		color: ${colors.GREY['44']};
		line-height: 1.14em;
	}
`;

export const SeparationSection = styled.div`
	margin: 0.8em 1.6em;
	width: calc(100% - 3.2em);
	height: 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
`;

class CitySelectorElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.instanceOf(List).isRequired,
		currentCityCode: PropTypes.string,
		currentPage: PropTypes.string,
		onCitySelected: PropTypes.func.isRequired,
		shallNotTransit: PropTypes.bool,
		location: PropTypes.object.isRequired,
	};
	state = {
		cityInputValue: '',
		isCitySearchInputFocused: false,
		cityCodeSearchResults: null,
		isFetchingResults: false,
	};

	handleCitySearchInput = e => {
		this.setState(
			{
				cityInputValue: e.target.value,
			},
			() => {
				const { cityInputValue } = this.state;
				const { citySearchIndex } = this.props;
				if (cityInputValue.length > 0) {
					this.setState(
						{
							isFetchingResults: true,
						},
						() => {
							citySearchIndex
								.search(cityInputValue)
								.then(({ hits }) => {
									const topFiveCitySearchCodeResults = hits.map(
										({ cityCode }) => cityCode,
									);
									this.setState({
										cityCodeSearchResults: new List(
											topFiveCitySearchCodeResults,
										),
										isFetchingResults: false,
									});
								});
						},
					);
				} else {
					this.setState({
						cityCodeSearchResults: null,
					});
				}
			},
		);
	};

	handleCitySearchFocus = () => {
		this.setState({ isCitySearchInputFocused: true });
	};

	onCityResultItemSelected = cityCode => {
		const { onCitySelected } = this.props;
		this.setState({ isCitySearchInputFocused: false });
		onCitySelected(cityCode);
	};

	handleClickOutside = e => {
		this.setState({
			isCitySearchInputFocused: false,
		});
	};

	renderSearchResults = (
		title,
		cityCodeSearchResults,
		numberOfResults,
		isNearBy,
		searchResults,
	) => {
		const { location, lang, citiesMap } = this.props;
		const resultSectionClassName = classNames({
			'nearby-cities-section': isNearBy,
			'search-result-section': searchResults,
		});
		return (
			<ResultSection className={resultSectionClassName}>
				<Conditional if={title}>
					<ResultSectionHeading>{title}</ResultSectionHeading>
				</Conditional>
				<ResultsItem>
					{cityCodeSearchResults &&
						cityCodeSearchResults.map((code, index) => {
							if (index >= numberOfResults) return;
							const cityDetails =
								citiesMap && citiesMap.get(code);
							if (!cityDetails) return null;
							const {
								cityCode,
								displayName,
								urlSlugs,
							} = cityDetails;
							const { q: searchQuery } = getQueryObject(location);
							const langPrefix = lang ? `/${lang}` : '';
							const currentLang = lang
								? getApiString(lang)
								: 'EN';
							const url = searchQuery
								? `${langPrefix}/search?q=${getWebPathString(
										searchQuery,
								  )}&c=${getWebPathString(
										displayName.toLowerCase(),
								  )}`
								: urlSlugs.get(currentLang);
							const pagesHref = searchQuery
								? `${lang ? '/[lang]' : ''}/search`
								: `/[lang]/cities/[city]?city=${cityCode.toLowerCase()}&lang=${currentLang}`;
							return (
								<Link key={cityCode} as={url} href={pagesHref}>
									<a
										className='city-link'
										onClick={() =>
											this.onCityResultItemSelected(
												cityCode,
											)
										}
									>
										<span className='city-display-name'>
											{displayName}
										</span>
									</a>
								</Link>
							);
						})}
				</ResultsItem>
			</ResultSection>
		);
	};

	render() {
		const {
			currentCityCode,
			citiesMap,
			searchLocation,
			lang,
			cityCodes,
			closeByCityCodes,
		} = this.props;
		const {
			cityInputValue,
			isCitySearchInputFocused,
			cityCodeSearchResults,
			isFetchingResults,
		} = this.state;
		const cityInputPlaceholder =
			currentCityCode && !cityInputValue
				? citiesMap.getIn([currentCityCode, 'displayName'])
				: strings.CITY_DROPDOWN.DEFAULT_TEXT;
		const citySearchDropdownClass = classNames({
			'top-modified': searchLocation === SEARCH_LOCATION.MID,
		});
		const recentCitySearches = new List(getRecentCitiesFromLocalStore());
		const showCloseByCities =
			closeByCityCodes && closeByCityCodes.size > 0 && !cityInputValue;
		const showRecentSearches =
			recentCitySearches &&
			recentCitySearches.size > 0 &&
			!cityInputValue;
		const showTopLocations =
			recentCitySearches &&
			recentCitySearches.size === 0 &&
			!cityInputValue;
		const doesCitySearchResultExists = !!(
			cityCodeSearchResults && cityCodeSearchResults.size > 0
		);
		const noResultsFound =
			!doesCitySearchResultExists &&
			!!cityInputValue &&
			!isFetchingResults;
		const locationPinClass = classNames({
			'location-pin-icon': true,
			'mid-location': searchLocation === SEARCH_LOCATION.MID,
		});
		return (
			<CitySelectorWrapper className='city-selector-wrapper'>
				<LocationPinSVG className={locationPinClass} />
				<input
					type='search'
					autoComplete='off'
					value={cityInputValue}
					onChange={this.handleCitySearchInput}
					placeholder={cityInputPlaceholder}
					onFocus={this.handleCitySearchFocus}
				/>
				<Conditional if={isCitySearchInputFocused}>
					<CitySearchResultsDropdown
						className={citySearchDropdownClass}
					>
						<Conditional if={showCloseByCities}>
							{this.renderSearchResults(
								strings.CITY_SEARCH_PAGE.CLOSE_CITIES.toUpperCase(),
								closeByCityCodes,
								2,
								true,
							)}
						</Conditional>
						<Conditional if={showCloseByCities}>
							<SeparationSection />
						</Conditional>
						<Conditional if={showRecentSearches}>
							{this.renderSearchResults(
								strings.CITY_SEARCH_PAGE.RECENT_SEARCHES.toUpperCase(),
								recentCitySearches,
								3,
							)}
						</Conditional>
						<Conditional if={showTopLocations}>
							{this.renderSearchResults(
								strings.CITY_SEARCH_PAGE.TOP_LOCATION.toUpperCase(),
								cityCodes,
								3,
							)}
						</Conditional>
						<Conditional if={cityInputValue}>
							{this.renderSearchResults(
								null,
								cityCodeSearchResults,
								5,
								false,
								true,
							)}
						</Conditional>
						<Conditional if={!cityInputValue}>
							<Link
								href={`${lang ? '/[lang]' : ''}/cities`}
								as={`${lang ? `/${lang}` : ''}/cities`}
							>
								<ExploreAllSection>
									<span className='explore-all-text'>
										{
											strings.CITY_SEARCH_PAGE
												.EXPLORE_LOCATIONS
										}
									</span>
									<ChevronRight className='chevron-right-icon' />
								</ExploreAllSection>
							</Link>
						</Conditional>
						<Conditional if={noResultsFound}>
							<Link
								href={'/[lang]/tours-city-digital-experiences'}
								as={`${
									lang ? `/${lang}` : '/en'
								}/tours-city-digital-experiences`}
							>
								<ExploreDigitalExperienceSection>
									<DigitalExperienceIcon className='digital-icon' />
									<span className='explore-dex-text'>
										{
											strings.CITY_SEARCH_PAGE
												.DIGITAL_EXPERIENCES.CTA
										}
									</span>
								</ExploreDigitalExperienceSection>
							</Link>
						</Conditional>
						<Conditional if={isFetchingResults}>
							<ExploreDigitalExperienceSection className='explore-digital-experiences-section'>
								<span className='explore-dex-text'>
									{strings.CITY_SEARCH_PAGE.SEARCHING}
								</span>
							</ExploreDigitalExperienceSection>
						</Conditional>
					</CitySearchResultsDropdown>
				</Conditional>
			</CitySelectorWrapper>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentPage: getCurrentPage(state),
	user: getUser(state),
});
const CitySelector = connect(mapStateToProps)(
	enhanceWithClickOutside(CitySelectorElements),
);
export default CitySelector;
