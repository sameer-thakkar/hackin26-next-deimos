import React from 'react';
import PropTypes from 'prop-types';
import CityCard from '../common/cityCardV2';
import { getWebPathString } from 'Utils/urlUtils';
import CircularList from '../common/circularList';
import ArrowButtonList from '../common/arrowButtonList';

/*
 * city cards shown in a list
 */

class SearchCityCardList extends React.Component {
	static propTypes = {
		cities: PropTypes.array.isRequired,
		query: PropTypes.string,
	};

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
		const { cities, query } = this.props;
		const cityCards = cities.map((city, index) => (
			<CityCard
				city={city}
				key={index}
				clickUrl={`/search?q=${query}&c=${getWebPathString(
					String(city.get('cityCode')),
				)}`}
				pageHref={`/search?q=${query}&c=${getWebPathString(
					String(city.get('cityCode')),
				)}`}
			/>
		));
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 3,
			elementsToShow: 4,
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

export default SearchCityCardList;
