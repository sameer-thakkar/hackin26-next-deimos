/* Node Modules */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Actions */
import { receiveCloseByCities } from 'Actions/city';
import { getCloseByCityCodes } from 'Utils/stateUtils';

class CloseByIndices extends Component {
	componentDidUpdate(prevProps) {
		const {
			citySearchIndex,
			onReceiveCloseByCities,
			closeByCityCodes,
			fetchNearbyCities,
		} = this.props;
		if (
			citySearchIndex !== prevProps.citySearchIndex &&
			!(closeByCityCodes && closeByCityCodes.length > 0) &&
			fetchNearbyCities
		) {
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

CloseByIndices.propTypes = {
	citySearchIndex: PropTypes.object,
	onReceiveCloseByCities: PropTypes.func,
	fetchNearbyCities: PropTypes.bool,
};

const mapStateToProps = state => ({
	closeByCityCodes: getCloseByCityCodes(state),
});

const mapDispatchToProps = dispatch => ({
	onReceiveCloseByCities: cityCodes => {
		dispatch(receiveCloseByCities(cityCodes));
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(CloseByIndices);
