/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import { List } from 'immutable';
import Link from 'next/link';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import withCookies from 'HOC/withCookies';
import Conditional from 'Components/common/conditional';
import CityCardsVerticalList from 'Components/mobile/cityCardsVerticalList';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Action Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Assets */
import { CloseSVGIcon, SmallSearchIconSvg } from 'Assets/svg/feedPage';
import { ChevronRight } from 'Assets/svg/productCard';

/* Utilities */
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getUser,
	getHost,
	getCloseByCityCodes,
} from 'Utils/stateUtils';
import { sortObjectAlphabetically } from 'Utils/gen';
import { trackPageView } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const CitySearchWrapper = styled.div`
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
	margin: 1.6em;
	height: 4.8em;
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
	height: 4.8em;
	justify-content: center;
	align-items: center;
	padding: 0 1.6em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.4em;
	background: ${colors.WHITE};
	width: calc(100vw - 3.2em);
	&.partial-width {
		width: calc(100vw - 6.4em);
	}
	transition: width 3s linear;
	input {
		width: 100%;
		margin-left: 0.75em;
		font-size: 1.6em;
		line-height: 1em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		&::placeholder {
			color: ${colors.GREY['44']};
		}
		&.partial-width::placeholder {
			color: ${colors.GREY['9F']};
		}
		&:focus {
			outline: none;
		}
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
	margin: 9.6em 1.6em 0 1.6em;
`;

const ExploreDigitalExperiencesSection = styled.div`
	display: flex;
	flex-direction: column;
	margin: 9.6em 1.6em 3.2em 1.6em;
	width: 80vw;
	.heading {
		font-size: 1.4em;
		line-height: 1.428em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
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
			stroke: ${colors.PINK};
		}
	}
	.explore-all-text {
		font-size: 1.6em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
		color: ${colors.PINK};
		line-height: 1em;
	}
`;

class CitiesPageElements extends Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.object.isRequired,
		closeByCityCodes: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCitySelected: PropTypes.func.isRequired,
		user: PropTypes.object,
		params: PropTypes.object,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.object,
	};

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
		onMountDispatch();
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
			helmetFunctions,
			cityCodes,
			citiesMap,
			params,
			onCitySelected,
			closeByCityCodes,
			lang,
		} = this.props;
		const searchBoxWrapperClass = classNames({
			'partial-width': isCitySearchInputFocused,
		});
		const recentCitySearches = new List(getRecentCitiesFromLocalStore(5));
		const doesCitySearchResultExists = !!(
			cityCodeSearchResults && cityCodeSearchResults.size > 0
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
							<SearchIcon>
								<SmallSearchIconSvg />
							</SearchIcon>
							<input
								className={searchBoxWrapperClass}
								type='search'
								autocomplete='off'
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
							const {
								heading,
								cityCodes: sectionCityCodes,
							} = section;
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
			</CitySearchWrapper>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	closeByCityCodes: getCloseByCityCodes(state),
	user: getUser(state),
	host: getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.CITIES));
		dispatch(fetchCities());
	},
	onCitySelected({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
		dispatchProps.onMountDispatch();
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
		...ownProps,
	};
};

const connectCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);

const CitiesPage = connectCitiesPage(withCookies(CitiesPageElements));

export default CitiesPage;
