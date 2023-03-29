import React from 'react';
import PropTypes from 'prop-types';

import CityCardCircle from 'Components/common/cityCardCircle';
import LateralCarousel from 'Components/common/lateralCarousel';

import { isServer } from 'Utils/envUtils';
import { getWebPathString } from 'Utils/urlUtils';

class CityCircleListSection extends React.PureComponent {
	static propTypes = {
		cities: PropTypes.array,
	};

	getCityCardList() {
		return this.props.cities.map((city, index) => (
			<CityCardCircle
				city={city}
				key={index}
				clickUrl={`/cities/${getWebPathString(String(city.cityCode))}`}
			/>
		));
	}
	getSettings() {
		let elementsToShow = 4;
		if (!isServer()) {
			if (document.documentElement.clientWidth >= 1900) {
				elementsToShow = 5;
			}
		}
		return {
			elementsToShow,
			elementsToSlide: elementsToShow - 1,
		};
	}
	getCityList() {
		const settings = this.getSettings();
		const cityCards = this.getCityCardList();
		return (
			<div className='horizontal-scroll-wrapper card-list-wrapper'>
				<LateralCarousel flatArrows={true} {...settings}>
					{cityCards}
				</LateralCarousel>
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
