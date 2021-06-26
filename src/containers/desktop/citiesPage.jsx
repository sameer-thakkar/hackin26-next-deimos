/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import Link from 'next/link';
import { List } from 'immutable';
import classNames from 'classnames';
/* Components */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
/* Actions */
import { changeCity } from 'Actions/city';
/* Utilities */
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCityCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getUser,
} from 'Utils/stateUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getApiString, getQueryObject, getWebPathString } from 'Utils/urlUtils';
import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';
/* Constants */
import { strings } from 'Constants/strings';
import { PAGE_TYPE } from 'Constants/constants';
/* Assets */
import { DigitalExperienceIcon, SmallSearchIconSvg } from 'Assets/svg/feedPage';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: -2.8em;
	.core-column-container {
		.cities-list-v2-scroll-wrapper {
			margin-top: 2rem;
			margin-bottom: 0;
		}
		.no-arrow-button-city-search {
			.cities-card-list {
				margin-left: -1.2em;
			}
		}
		.margin-to-right {
			margin: 1.2em 2.4em 1.2em 0;
		}
	}
`;

const CitySearchBanner = styled.div`
	width: 100vw;
	height: 23.5em;
	background: ${colors.GREY.F8};
	margin-bottom: 6em;
`;

const ContentWrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-start;
	max-width: 1200px;
	min-width: 1000px;
	height: 23.5em;
	margin: 0 auto;
`;

const ContentContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const InfoText = styled.h1`
	font-size: 3.2em;
	font-family: ${fonts.GRAPHIK};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	color: ${colors.GREY['44']};
	line-height: 1em;
`;

const SearchInputContainer = styled.div`
	display: flex;
	height: 5.2em;
	width: 38.4em;
	padding: 1.6em;
	margin-top: 2.4em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.4em;
	background: ${colors.WHITE};
	position: relative;
	input {
		width: 100%;
		margin-left: 0.625em;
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
`;

const SearchIcon = styled.div`
	svg {
		width: 1.6em;
		height: 1.6em;
	}
`;

const CitySearchResultsDropdown = styled.div`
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

const ResultSection = styled.div`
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

const ResultSectionHeading = styled.div`
	font-size: 1.2em;
	font-family: ${fonts.AVENIR};
	font-weight: ${fonts.FONT_WEIGHT.BOLD};
	color: ${colors.GREY['88']};
	line-height: 1.3333333333em;
	margin: 0 1.3333333333em 1.3333333333em 1.3333333333em;
`;

const ResultsItem = styled.div`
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

const ExploreDigitalExperienceSection = styled.div`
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

const SeparationSection = styled.div`
	margin: 0.8em 1.6em;
	width: calc(100% - 3.2em);
	height: 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
`;

class CitiesPage extends Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		discoverableCityCodes: PropTypes.object,
		params: PropTypes.object,
	};

	state = {
		cityInputValue: '',
		isCitySearchInputFocused: false,
		cityCodeSearchResults: null,
		isFetchingResults: false,
	};

	componentDidMount() {
		document.addEventListener('click', this.handleClickOutside, true);
	}

	componentWillUnmount() {
		document.removeEventListener('click', this.handleClickOutside, true);
	}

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

	handleClickOutside = e => {
		const targetClass = e.target.getAttribute('class');
		if (targetClass) {
			if (
				!targetClass.includes('search-input-wrapper') &&
				!targetClass.includes('city-search-input') &&
				!targetClass.includes('explore-digital-experiences-section') &&
				!targetClass.includes('digital-icon') &&
				!targetClass.includes('explore-dex-text')
			) {
				this.setState({
					isCitySearchInputFocused: false,
				});
			}
		}
	};

	onCityResultItemSelected = cityCode => {
		const { onCitySelected } = this.props;
		this.setState({ isCitySearchInputFocused: false });
		onCitySelected(cityCode);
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
			cityCodes,
			closeByCityCodes,
			location: {
				query: { lang },
			},
		} = this.props;
		const {
			cityInputValue,
			isCitySearchInputFocused,
			cityCodeSearchResults,
			isFetchingResults,
		} = this.state;
		const showCloseByCities =
			closeByCityCodes && closeByCityCodes.size > 0 && !cityInputValue;
		const recentCitySearches = new List(getRecentCitiesFromLocalStore(5));
		const showRecentSearches =
			recentCitySearches &&
			recentCitySearches.size > 0 &&
			!cityInputValue;
		const showRecentSearchesCarousel =
			recentCitySearches && recentCitySearches.size > 0;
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
		return (
			<>
				<MainContainer>
					<HelmetUtilities {...this.props.helmetFunctions} />
					<CitySearchBanner>
						<ContentWrapper>
							<ContentContainer>
								<InfoText>
									{strings.CITY_SEARCH_PAGE.HEADING}
								</InfoText>
								<SearchInputContainer className='search-input-wrapper'>
									<SearchIcon>
										<SmallSearchIconSvg />
									</SearchIcon>
									<input
										type='search'
										autoComplete='off'
										className='city-search-input'
										value={cityInputValue}
										onChange={this.handleCitySearchInput}
										placeholder={
											strings.CITY_SEARCH_PAGE
												.SEARCH_INPUT_PLACEHOLDER
										}
										onFocus={this.handleCitySearchFocus}
									/>
									<Conditional if={isCitySearchInputFocused}>
										<CitySearchResultsDropdown
											pageType={PAGE_TYPE.CITIES}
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
											<Conditional
												if={showRecentSearches}
											>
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
											<Conditional if={noResultsFound}>
												<Link
													href={
														'/[lang]/tours-city-digital-experiences'
													}
													as={`${
														lang
															? `/${lang}`
															: '/en'
													}/tours-city-digital-experiences`}
												>
													<ExploreDigitalExperienceSection className='explore-digital-experiences-section'>
														<DigitalExperienceIcon className='digital-icon' />
														<span className='explore-dex-text'>
															{
																strings
																	.CITY_SEARCH_PAGE
																	.DIGITAL_EXPERIENCES
																	.CTA
															}
														</span>
													</ExploreDigitalExperienceSection>
												</Link>
											</Conditional>
											<Conditional if={isFetchingResults}>
												<ExploreDigitalExperienceSection className='explore-digital-experiences-section'>
													<span className='explore-dex-text'>
														{
															strings
																.CITY_SEARCH_PAGE
																.SEARCHING
														}
													</span>
												</ExploreDigitalExperienceSection>
											</Conditional>
										</CitySearchResultsDropdown>
									</Conditional>
								</SearchInputContainer>
							</ContentContainer>
						</ContentWrapper>
					</CitySearchBanner>
					<Conditional if={showRecentSearchesCarousel}>
						<div className='core-column-container'>
							<FeedSectionHeader
								title={strings.CITY_SEARCH_PAGE.RECENT_SEARCHES}
							/>
							<CityCardList
								renderImagesInServer={true}
								preCalculatedCityCodes={recentCitySearches}
								paramLang={lang}
							/>
						</div>
					</Conditional>
					<div className='core-column-container'>
						<FeedSectionHeader
							title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
						/>
						<CityCardList
							renderImagesInServer={true}
							preCalculatedCityCodes={closeByCityCodes}
							paramLang={lang}
						/>
					</div>
					<div className='core-column-container'>
						<FeedSectionHeader
							title={strings.CITY_SEARCH_PAGE.ALL_LOCATION}
						/>
						<CityCardList
							renderImagesInServer={true}
							showAllCards
							showAlphabetically
							paramLang={lang}
						/>
					</div>
				</MainContainer>
			</>
		);
	}
}

CitiesPage.propTypes = {
	citiesMap: PropTypes.object.isRequired,
	cityCodes: PropTypes.object.isRequired,
	user: PropTypes.object.isRequired,
	currentCityCode: PropTypes.string,
	params: PropTypes.object,
};
const mapStateToProps = (state, ownProps) => ({
	params: ownProps.router.query,
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	currentPage: getCurrentPage(state),
	user: getUser(state),
});
const mapDispatchToProps = dispatch => ({
	onCitySelected: cityCode => {
		dispatch(changeCity({ cityCode }));
	},
});
export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CitiesPage),
);
