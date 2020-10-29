/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

/* Actions */
import { receiveCloseByCities } from 'Actions/city';

class CloseByCities extends Component {
	componentDidUpdate(prevProps) {
		const { citySearchIndex, onReceiveCloseByCities } = this.props;
		if (citySearchIndex !== prevProps.citySearchIndex) {
			citySearchIndex
				.search('', {
					aroundLatLngViaIP: true,
					aroundRadius: 'all',
					hitsPerPage: 5,
				})
				.then(({ hits }) => {
					const topFiveNearByCityCodes = hits.map(
						({ cityCode }) => cityCode,
					);
					onReceiveCloseByCities(topFiveNearByCityCodes);
				});
		}
	}

	render() {
		return null;
	}
}

CloseByCities.propTypes = {
	citySearchIndex: PropTypes.object,
	onReceiveCloseByCities: PropTypes.func,
};

const mapDispatchToProps = dispatch => ({
	onReceiveCloseByCities: cityCodes => {
		dispatch(receiveCloseByCities(cityCodes));
	},
});

export default connect(null, mapDispatchToProps)(CloseByCities);
