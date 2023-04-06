import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { getCityUrl } from 'Utils/cityUtils';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';

import CityCard from './cityCard';

type CityCardListElementsProps = {
	paramLang?: string;
	excludeCityCode?: string;
};

class CityCardListElements extends React.PureComponent<CityCardListElementsProps> {
	getCityCardList() {
		// @ts-expect-error TS(2339): Property 'cityCodes' does not exist on type 'Reado... Remove this comment to see the full error message
		const { paramLang, cityCodes, excludeCityCode, citiesMap } = this.props;
		const cityCards = cityCodes
			.filter((cityCode: any) => cityCode !== excludeCityCode)
			.map((cityCode: any) => citiesMap?.[cityCode])
			.map((city: any, index: any) => (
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
			<div
				className='cities-card-wrapper'
				// @ts-expect-error TS(2322): Type '{ children: any; className: string; rel: any... Remove this comment to see the full error message
				rel={(this as any).onContainerMount}
			>
				{cityCards}
			</div>
		);
	}

	render() {
		return this.getCityCardList();
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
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
