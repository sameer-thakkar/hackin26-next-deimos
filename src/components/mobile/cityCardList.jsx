import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { List, Map } from 'immutable';
import { getCityUrl } from 'Utils/cityUtils';
import CityCard from './cityCard';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';

class CityCardListElements extends React.PureComponent {
	static propTypes = {
		cityCodes: PropTypes.instanceOf(List).isRequired,
		citiesMap: PropTypes.instanceOf(Map).isRequired,
		paramLang: PropTypes.string,
		excludeCityCode: PropTypes.string,
	};

	getCityCardList() {
		const { paramLang, cityCodes, excludeCityCode, citiesMap } = this.props;
		const cityCards = cityCodes
			.filter(cityCode => cityCode !== excludeCityCode)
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
				/>
			));
		return (
			<div className='cities-card-wrapper' rel={this.onContainerMount}>
				{cityCards}
			</div>
		);
	}

	render() {
		return this.getCityCardList();
	}
}

const mapStateToProps = (state, ownProps) => ({
	paramLang: ownProps.router.query.lang,
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
});

const CityCardList = withRouter(connect(mapStateToProps)(CityCardListElements));

CityCardList.propTypes = {
	paramLang: PropTypes.string,
	excludeCityCode: PropTypes.string,
};

export default CityCardList;
