import React, { Component } from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

import { DigitalExperienceIcon } from 'Assets/svg/feedPage';
import { SmallSearchIconSvg } from 'Assets/svg/feedPage/SmallSearchIconSvg';

import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';
import { getDecodedUrlSlugs } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCityCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getUser,
} from 'Utils/stateUtils';
import { getApiString, getQueryObject, getWebPathString } from 'Utils/urlUtils';

import { changeCity } from 'Actions/city';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: -4.8em;

	.core-column-container {
		.cities-list-v2-scroll-wrapper {
			margin-top: 2rem;
			margin-bottom: 0;
		}

		.margin-to-right {
			margin: 1.2em 2.4em 1.2em 0;
		}
	}
`;

const CitySearchBanner = styled.div`
	width: 100vw;
	height: 23rem;
	background: ${colors.GREY.FLOATING};
	margin-bottom: 7.2rem;
`;

const ContentWrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-start;
	max-width: 1200px;
	min-width: 1000px;
	height: 23rem;
	margin: 0 auto;
`;

const ContentContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const InfoText = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
`;

const SearchInputContainer = styled.div`
	display: flex;
	height: 6.4rem;
	width: 58.8rem;
	padding: 1.6em;
	margin-top: 3.2em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 1.2rem;
	background: ${colors.WHITE};
	position: relative;

	input {
		width: 100%;
		margin-left: 0.625em;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G4a};

		&::placeholder {
			color: ${colors.GREY_DS.G4a};
		}

		&:focus {
			outline: none;
		}
	}
`;

const SearchIcon = styled.div`
	svg {
		width: 2.4rem;
		height: 2.4rem;
	}
`;

const CitySearchResultsDropdown = styled.div<{ pageType?: string }>`
	position: absolute;
	top: ${props =>
		(props as any).pageType === PAGE_TYPE.CITIES ? '7rem' : '7rem'};
	border: 1px solid ${colors.GREY.E2};
	width: ${props =>
		(props as any).pageType === PAGE_TYPE.CITIES ? '58.5em' : '23.3em'};
	filter: drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1))
		drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1));
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	z-index: 99;
	padding: 1.2em 0;

	&.top-modified {
		top: 7rem;
		right: 0;
	}

	${props => ((props as any).pageType === PAGE_TYPE.CITIES ? 'left: 0' : '')}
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
	color: ${colors.GREY['66']};
	margin: 0 1.3333333333em 1.3333333333em 1.3333333333em;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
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
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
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
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const SeparationSection = styled.div`
	margin: 0.8em 1.6em;
	width: calc(100% - 3.2em);
	height: 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
`;

const SpaceBlock = styled.div`
	height: 2.4rem;
`;

type CitiesPageProps = {
	citiesMap?: any;
	discoverableCityCodes?: any;
	params?: any;
};

type CitiesPageState = any;

class CitiesPage extends Component<CitiesPageProps, CitiesPageState> {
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

	handleCitySearchInput = (e: any) => {
		this.setState(
			{
				cityInputValue: e.target.value,
			},
			() => {
				const { cityInputValue } = this.state;
				// @ts-expect-error TS(2339): Property 'citySearchIndex' does not exist on type ... Remove this comment to see the full error message
				const { citySearchIndex } = this.props;
				if (cityInputValue.length > 0) {
					this.setState(
						{
							isFetchingResults: true,
						},
						() => {
							citySearchIndex
								.search(cityInputValue)
								// @ts-expect-error TS(7031): Binding element 'hits' implicitly has an 'any' typ... Remove this comment to see the full error message
								.then(({ hits }) => {
									const topFiveCitySearchCodeResults =
										// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
										hits.map(({ cityCode }) => cityCode);
									this.setState({
										cityCodeSearchResults:
											topFiveCitySearchCodeResults,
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

	handleClickOutside = (e: any) => {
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

	onCityResultItemSelected = (cityCode: any) => {
		// @ts-expect-error TS(2339): Property 'onCitySelected' does not exist on type '... Remove this comment to see the full error message
		const { onCitySelected } = this.props;
		this.setState({ isCitySearchInputFocused: false });
		onCitySelected(cityCode);
	};

	renderSearchResults = (
		title: any,
		cityCodeSearchResults: any,
		numberOfResults: any,
		isNearBy: any,
		searchResults: any,
	) => {
		// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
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
				<ResultsItem data-qa-marker='results-item'>
					{cityCodeSearchResults &&
						cityCodeSearchResults.map((code: any, index: any) => {
							if (index >= numberOfResults) return;
							const cityDetails = citiesMap && citiesMap?.[code];
							if (!cityDetails) return null;
							const { cityCode, displayName } = cityDetails;
							const urlSlugs = getDecodedUrlSlugs(
								cityDetails?.urlSlugs,
							);
							const { q: searchQuery } = getQueryObject(location);
							const langPrefix = lang ? `/${lang}` : '';
							const currentLang = lang
								? getApiString(lang)
								: 'EN';
							const url = searchQuery
								? `${langPrefix}/search?q=${getWebPathString(
										searchQuery as string,
								  )}&c=${getWebPathString(
										displayName.toLowerCase(),
								  )}`
								: urlSlugs?.[currentLang];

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
			// @ts-expect-error TS(2339): Property 'cityCodes' does not exist on type 'Reado... Remove this comment to see the full error message
			cityCodes,
			// @ts-expect-error TS(2339): Property 'closeByCityCodes' does not exist on type... Remove this comment to see the full error message
			closeByCityCodes,
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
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
			closeByCityCodes && closeByCityCodes.length > 0 && !cityInputValue;
		const showTopDestinations = closeByCityCodes?.length > 0;
		const recentCitySearches = getRecentCitiesFromLocalStore(5);
		const showRecentSearches =
			recentCitySearches &&
			recentCitySearches.length > 0 &&
			!cityInputValue;
		const showRecentSearchesCarousel =
			recentCitySearches && recentCitySearches.length > 0;
		const showTopLocations =
			recentCitySearches &&
			recentCitySearches.length === 0 &&
			!cityInputValue;
		const doesCitySearchResultExists = !!(
			cityCodeSearchResults && (cityCodeSearchResults as any).length > 0
		);
		const noResultsFound =
			!doesCitySearchResultExists &&
			!!cityInputValue &&
			!isFetchingResults;
		return (
			<>
				<MainContainer>
					<HelmetUtilities {...(this.props as any).helmetFunctions} />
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
												{/* @ts-expect-error TS(2554): Expected 5 arguments, but got 4. */}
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
												{/* @ts-expect-error TS(2554): Expected 5 arguments, but got 3. */}
												{this.renderSearchResults(
													strings.CITY_SEARCH_PAGE.RECENT_SEARCHES.toUpperCase(),
													recentCitySearches,
													3,
												)}
											</Conditional>

											<Conditional if={showTopLocations}>
												{/* @ts-expect-error TS(2554): Expected 5 arguments, but got 3. */}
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

					<Conditional if={showTopDestinations}>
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
					</Conditional>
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
				<SpaceBlock />
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<DownloadAppSection isMid={true} />
			</>
		);
	}
}
const mapStateToProps = (state: any, ownProps: any) => ({
	params: ownProps.router.query,
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	currentPage: getCurrentPage(state),
	user: getUser(state),
});
const mapDispatchToProps = (dispatch: any) => ({
	onCitySelected: (cityCode: any) => {
		dispatch(changeCity({ cityCode }));
	},
});
export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CitiesPage),
);
