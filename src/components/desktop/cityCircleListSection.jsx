import React from 'react';
import PropTypes from 'prop-types';
import CircularList from '../common/circularList';
import CityCardCircle from '../common/cityCardCircle';
import UrlUtils from 'Utils/urlUtils';
import EnvUtils from 'Utils/envUtils';

import ArrowButtonList from '../common/arrowButtonList';

class CityCircleListSection extends React.PureComponent {
	static propTypes = {
		cities: PropTypes.array.isRequired,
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
		return this.props.cities.map((city, index) => (
			<CityCardCircle
				city={city}
				key={index}
				clickUrl={`/cities/${UrlUtils.getWebPathString(
					String(city.cityCode),
				)}`}
			/>
		));
	}
	getSettings() {
		let elementsToShow = 4;
		if (!EnvUtils.isServer()) {
			if (document.documentElement.clientWidth >= 1900) {
				elementsToShow = 5;
			}
		}
		return {
			elementsToShow,
			elementsToSlide: elementsToShow - 1,
			registerNext: this.registerNextCallback,
			registerPrev: this.registerPrevCallback,
		};
	}
	getCityList() {
		const settings = this.getSettings();
		const cityCards = this.getCityCardList();
		return (
			<div className='horizontal-scroll-wrapper card-list-wrapper'>
				<ArrowButtonList
					onNext={this.onNext}
					onPrev={this.onPrev}
					flatArrows={true}
				>
					<CircularList {...settings}>{cityCards}</CircularList>
				</ArrowButtonList>
			</div>
		);
	}

	registerNextCallback = func => {
		this.nextCallback = func;
	};

	registerPrevCallback = func => {
		this.prevCallback = func;
	};
	render() {
		return (
			<div className='city-card-circle-section-wrapper'>
				{this.getCityList()}
			</div>
		);
	}
}

export default CityCircleListSection;
