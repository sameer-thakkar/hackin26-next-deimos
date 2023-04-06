import React, { Component } from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import CityCardsVerticalList from 'Components/mobile/cityCardsVerticalList';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { ChevronRight } from 'Assets/svg/productCard';

import { trackPageView } from 'Utils/analytics';
import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';
import { sortObjectAlphabetically } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getDiscoverableCityCodes,
	getHost,
	getUser,
} from 'Utils/stateUtils';

import { fetchCities } from 'Thunks/city';
/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CitySearchWrapper = styled.div`
	.fixed-container {
		width: 100%;
		background: ${colors.WHITE};
	}
`;

const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 1.6em 2.4em;
	height: 5.2rem;
	justify-content: space-between;
	align-items: center;
	transition: width 3s linear;

	svg.close-svg {
		width: 1.6em;
		height: 1.6em;
		margin-left: 1.6em;
	}
`;

const SearchInputContainer = styled.div`
	display: flex;
	height: 5.2rem;
	justify-content: center;
	align-items: center;
	padding: 0 1.6em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	width: calc(100vw - 3.2em);
	transition: width 3s linear;

	&.partial-width {
		width: calc(100vw - 6.4em);
	}

	input {
		width: 100%;
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

		&::placeholder {
			color: ${colors.GREY_DS.G4a};
		}

		&.partial-width::placeholder {
			color: ${colors.GREY_DS.G4a};
		}

		&:focus {
			outline: none;
		}
	}
`;

const SearchResultsWrapper = styled.div`
	margin: 3.2rem 2.4rem 0;
`;

const ExploreDigitalExperiencesSection = styled.div`
	display: flex;
	flex-direction: column;
	margin: 9.6em 1.6em 3.2em 2.4em;
	width: 80vw;

	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['44']};
	}
`;

const ExploreDigitalExperienceLink = styled.div`
	display: flex;
	margin-top: 1.6em;
	align-items: center;
	cursor: pointer;

	.chevron-right-icon {
		width: 1.6em;
		height: 1.6em;
		margin-left: 0.8em;

		path {
			stroke: ${colors.PURPS};
		}
	}

	.explore-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.PURPS};
	}
`;

type CitiesPageElementsProps = {
	citiesMap?: any;
	cityCodes?: any;
	closeByCityCodes?: any;
	onMountDispatch?: (...args: any[]) => any;
	onCitySelected?: (...args: any[]) => any;
	user?: any;
	params?: any;
	host?: string;
	cookies?: any;
};

type CitiesPageElementsState = any;

class CitiesPageElements extends Component<
	CitiesPageElementsProps,
	CitiesPageElementsState
> {
	state = {
		cityInputValue: '',
		isCitySearchInputFocused: false,
		cityCodeSearchResults: null,
		isFetchingResults: false,
	};

	componentDidMount() {
		const { onMountDispatch } = this.props;
		trackPageView({
			pageType: PAGE_TYPE.CITIES,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch();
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

	handleCitySearchBlur = () => {
		this.setState({ isCitySearchInputFocused: false });
	};

	handleCrossButton = () => {
		this.setState({
			isCitySearchInputFocused: false,
		});
	};

	render() {
		const {
			cityInputValue,
			isCitySearchInputFocused,
			cityCodeSearchResults,
			isFetchingResults,
		} = this.state;
		const {
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			cityCodes,
			citiesMap,
			params,
			onCitySelected,
			closeByCityCodes,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<C... Remove this comment to see the full error message
			lang,
		} = this.props;
		const searchBoxWrapperClass = classNames({
			'partial-width': isCitySearchInputFocused,
		});
		const recentCitySearches = getRecentCitiesFromLocalStore(5);
		const doesCitySearchResultExists = !!(
			cityCodeSearchResults && (cityCodeSearchResults as any).length > 0
		);
		const gridStructure = [
			{
				heading: strings.CITY_SEARCH_PAGE.RECENT_SEARCHES,
				cityCodes: recentCitySearches,
			},
			{
				heading: strings.CITY_SEARCH_PAGE.CLOSE_CITIES,
				cityCodes: closeByCityCodes,
			},
			{
				heading: strings.CITY_SEARCH_PAGE.ALL_LOCATION,
				cityCodes: sortObjectAlphabetically(cityCodes),
			},
		];
		const noResultsFound =
			!doesCitySearchResultExists &&
			!!cityInputValue &&
			!isFetchingResults;
		return (
			<CitySearchWrapper>
				<HelmetUtilities {...helmetFunctions} />
				<div className='fixed-container'>
					<SearchBoxWrapper className={searchBoxWrapperClass}>
						<SearchInputContainer>
							<input
								className={searchBoxWrapperClass}
								type='search'
								autoComplete='off'
								value={cityInputValue}
								onChange={this.handleCitySearchInput}
								placeholder={strings.CITY_DROPDOWN.DEFAULT_TEXT}
								onFocus={this.handleCitySearchFocus}
								onBlur={this.handleCitySearchBlur}
							/>
						</SearchInputContainer>

						<Conditional if={isCitySearchInputFocused}>
							<CloseSVGIcon
								className={'close-svg'}
								onClick={this.handleCrossButton}
							/>
						</Conditional>
					</SearchBoxWrapper>
				</div>

				<Conditional
					if={!doesCitySearchResultExists && !cityInputValue}
				>
					<SearchResultsWrapper>
						{gridStructure.map(section => {
							const { heading, cityCodes: sectionCityCodes } =
								section;
							return (
								<CityCardsVerticalList
									key={section.heading}
									heading={heading}
									cityCodes={sectionCityCodes}
									citiesMap={citiesMap}
									params={params}
									onCitySelected={onCitySelected}
								/>
							);
						})}
					</SearchResultsWrapper>
				</Conditional>

				<Conditional
					if={doesCitySearchResultExists && !!cityInputValue}
				>
					<SearchResultsWrapper>
						<Conditional if={doesCitySearchResultExists}>
							<CityCardsVerticalList
								// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'any[] | und... Remove this comment to see the full error message
								cityCodes={cityCodeSearchResults}
								citiesMap={citiesMap}
								params={params}
								onCitySelected={onCitySelected}
							/>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>

				<Conditional if={noResultsFound}>
					<Link
						href={'/[lang]/tours-city-digital-experiences'}
						as={`${
							lang ? `/${lang}` : '/en'
						}/tours-city-digital-experiences`}
					>
						<ExploreDigitalExperiencesSection>
							<LSpan className='heading'>
								{
									strings.CITY_SEARCH_PAGE.DIGITAL_EXPERIENCES
										.HEADING
								}
							</LSpan>
							<ExploreDigitalExperienceLink>
								<span className='explore-all-text'>
									{
										strings.CITY_SEARCH_PAGE
											.DIGITAL_EXPERIENCES.CTA
									}
								</span>
								<ChevronRight className='chevron-right-icon' />
							</ExploreDigitalExperienceLink>
						</ExploreDigitalExperiencesSection>
					</Link>
				</Conditional>

				<Conditional if={isFetchingResults}>
					<ExploreDigitalExperiencesSection>
						<LSpan className='heading'>
							{strings.CITY_SEARCH_PAGE.SEARCHING}
						</LSpan>
					</ExploreDigitalExperiencesSection>
				</Conditional>
				<DownloadSection />
				<WhyHeadoutStrip />
			</CitySearchWrapper>
		);
	}
}

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	user: getUser(state),
	host: getHost(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.CITIES));
		dispatch(fetchCities());
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCitySelected({ cityCode, cookies }) {
		// @ts-expect-error TS(2345): Argument of type '{ cityCode: any; cookies: any; }... Remove this comment to see the full error message
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = connectCitiesPage(withCookies(CitiesPageElements));

export default CitiesPage;
