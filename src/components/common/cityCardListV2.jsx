import React from 'react';
import PropTypes from 'prop-types';
import { List, Map } from 'immutable';
import { connect } from 'react-redux';
import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';
import CityCard from './cityCardV2';
import {
	getDiscoverableCityCodes,
	getCitiesMap,
	getCurrentCityCode,
} from 'Utils/stateUtils';
import CircularList from './circularList';
import ArrowButtonList from './arrowButtonList';
import { fetchCities } from 'Thunks/city';

class CityCardListElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.instanceOf(Map).isRequired,
		cityCodes: PropTypes.instanceOf(List).isRequired,
		paramLang: PropTypes.string,
		currentCityCode: PropTypes.string,
		requestCities: PropTypes.func.isRequired,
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
		const { paramLang, cityCodes, currentCityCode, citiesMap } = this.props;
		const cityCards = cityCodes
			.filter(cityCode => cityCode !== currentCityCode)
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
				/>
			))
			.toArray();
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 5,
			elementsToShow: 5,
			registerNext: this.registerNext,
			registerPrev: this.registerPrev,
		};
		return (
			<div className='horizontal-scroll-wrapper cities-list-v2-scroll-wrapper'>
				<ArrowButtonList onNext={this.onNext} onPrev={this.onPrev}>
					<CircularList {...settings}>{cityCards}</CircularList>
				</ArrowButtonList>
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
};

CityCardList.defaultProps = {
	renderImagesInServer: false,
};

export default CityCardList;
