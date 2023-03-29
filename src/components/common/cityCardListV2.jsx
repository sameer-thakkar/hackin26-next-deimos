import React, { Component } from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import LateralCarousel from 'Components/common/lateralCarousel';
import RenderOneOf from 'Components/common/renderOneOf';

import { getCityUrl } from 'Utils/cityUtils';
import { sortObjectAlphabetically } from 'Utils/gen';
import {
	getCitiesMap,
	getCurrentCityCode,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';

import { fetchCities } from 'Thunks/city';

import {
	NEAR_BY_CITIES_COUNT,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';

import CityCard from './cityCardV2';

const CitiesCardListWrapper = styled.div`
	.arrow-button-wrapper {
		top: 10.8rem;
	}
`;

const AllCardsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	width: 125em;
`;

class CityCardListElements extends Component {
	static propTypes = {
		paramLang: PropTypes.string,
		currentCityCode: PropTypes.string,
		requestCities: PropTypes.func,
	};

	componentDidMount() {
		const { cityCodes, requestCities } = this.props;
		if (!cityCodes || cityCodes.length === 0) requestCities();
	}

	getCityCardList() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			preCalculatedCityCodes,
			showAllCards,
			showAlphabetically,
			isHomePage,
			isNearByCitiesSection,
		} = this.props;
		const cityCodesToShow = preCalculatedCityCodes
			? preCalculatedCityCodes
			: showAlphabetically
			? sortObjectAlphabetically(cityCodes)
			: cityCodes;
		const isCardsArrowsRequired = cityCodesToShow.length > 6;
		const filteredCityCodes = isHomePage
			? cityCodesToShow.slice(0, TOP_DESTINATIONS_COUNT)
			: isNearByCitiesSection
			? cityCodesToShow.slice(0, NEAR_BY_CITIES_COUNT)
			: cityCodesToShow;
		const cityCards = filteredCityCodes
			.map(cityCode => citiesMap?.[cityCode])
			.map((city, index) => (
				<CityCard
					city={city}
					key={index}
					pageHref={getCityUrl({
						city,
						paramLang,
						withBase: false,
					})}
					renderImageInServer={true}
					className={showAllCards ? 'margin-to-right' : ''}
				/>
			));
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 5,
			elementsToShow: 6,
		};

		return (
			<CitiesCardListWrapper
				className={`horizontal-scroll-wrapper cities-list-v2-scroll-wrapper ${
					isCardsArrowsRequired ? '' : 'no-arrow-button-city-search'
				}`}
			>
				<RenderOneOf
					positionalConditions={[!showAllCards, showAllCards]}
				>
					<LateralCarousel {...settings}>{cityCards}</LateralCarousel>
					<AllCardsContainer>{cityCards}</AllCardsContainer>
				</RenderOneOf>
			</CitiesCardListWrapper>
		);
	}

	registerNext = func => {
		this.nextCallback = func;
	};

	registerPrev = func => {
		this.prevCallback = func;
	};

	render() {
		return this.getCityCardList();
	}
}

const mapStateToProps = (state, ownProps) => ({
	paramLang: ownProps.paramLang,
	cityCodes: getDiscoverableCityCodes(state),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
});

const mapDispatchToProps = dispatch => ({
	requestCities() {
		dispatch(fetchCities());
	},
});

const CityCardList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(CityCardListElements);

CityCardList.propTypes = {
	showAllCards: PropTypes.bool,
	preCalculatedCityCodes: PropTypes.array,
	noOfCards: PropTypes.number,
	showAlphabetically: PropTypes.bool,
};

CityCardList.defaultProps = {
	showAllCards: false,
};

export default CityCardList;
