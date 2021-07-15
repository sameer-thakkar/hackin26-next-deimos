import React, { Component } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { List, Map } from 'immutable';
import { connect } from 'react-redux';
import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';
import CityCard from './cityCardV2';
import {
	getCitiesMap,
	getCurrentCityCode,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import CircularList from './circularList';
import ArrowButtonList from './arrowButtonList';
import { fetchCities } from 'Thunks/city';
import RenderOneOf from 'Components/common/renderOneOf';
import { sortObjectAlphabetically } from 'Utils/gen';
import { NEAR_BY_CITIES_COUNT, TOP_DESTINATIONS_COUNT } from 'Constants/constants';

const AllCardsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	width: 125em;
`;

class CityCardListElements extends Component {
	static propTypes = {
		citiesMap: PropTypes.instanceOf(Map),
		cityCodes: PropTypes.instanceOf(List),
		paramLang: PropTypes.string,
		currentCityCode: PropTypes.string,
		requestCities: PropTypes.func,
		renderImagesInServer: PropTypes.bool,
	};

	componentDidMount() {
		const { cityCodes, requestCities } = this.props;
		if (!cityCodes || cityCodes.size === 0) requestCities();
	}

	onNext = () => {
		if (this.nextCallback) {
			this.nextCallback();
		}
	};

	onPrev = () => {
		if (this.prevCallback) {
			this.prevCallback();
		}
	};

	getCityCardList() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			preCalculatedCityCodes,
			showAllCards,
			showAlphabetically,
			isHomePage,
			isNearByCitiesSection
		} = this.props;
		const cityCodesToShow = preCalculatedCityCodes
			? preCalculatedCityCodes
			: showAlphabetically
			? sortObjectAlphabetically(cityCodes)
			: cityCodes;
		const isCardsArrowsRequired = cityCodesToShow.size > 6;
		const filteredCityCodes = isHomePage
			? cityCodesToShow.slice(0, TOP_DESTINATIONS_COUNT) : isNearByCitiesSection ? cityCodesToShow.slice(0, NEAR_BY_CITIES_COUNT)
			: cityCodesToShow;
		const cityCards = filteredCityCodes
			.map(cityCode => citiesMap.get(cityCode))
			.map((city, index) => (
				<CityCard
					city={city}
					key={index}
					clickUrl={getCityUrl({
						city,
						paramLang,
						withBase: false,
					})}
					pageHref={getCityPageHref({
						city,
						paramLang,
						withBase: false,
					})}
					renderImageInServer={true}
					className={showAllCards ? 'margin-to-right' : ''}
				/>
			))
			.toArray();
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 6,
			elementsToShow: 6,
			registerNext: this.registerNext,
			registerPrev: this.registerPrev,
		};
		return (
			<div
				className={`horizontal-scroll-wrapper cities-list-v2-scroll-wrapper ${
					isCardsArrowsRequired ? '' : 'no-arrow-button-city-search'
				}`}
			>
				<RenderOneOf
					positionalConditions={[
						isCardsArrowsRequired && !showAllCards,
						!isCardsArrowsRequired && !showAllCards,
						true,
						showAllCards,
					]}
				>
					<ArrowButtonList onNext={this.onNext} onPrev={this.onPrev}>
						<CircularList {...settings}>{cityCards}</CircularList>
					</ArrowButtonList>
					<CircularList {...settings}>{cityCards}</CircularList>
					<AllCardsContainer>{cityCards}</AllCardsContainer>
				</RenderOneOf>
			</div>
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
	renderImagesInServer: PropTypes.bool,
	showAllCards: PropTypes.bool,
	preCalculatedCityCodes: PropTypes.array,
	noOfCards: PropTypes.number,
	showAlphabetically: PropTypes.bool,
};

CityCardList.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default CityCardList;
