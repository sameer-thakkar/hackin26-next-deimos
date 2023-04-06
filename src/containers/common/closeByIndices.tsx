import React, { Component } from 'react';
import { connect } from 'react-redux';

import { getCloseByCityCodes } from 'Utils/stateUtils';

import { receiveCloseByCities } from 'Actions/city';

type CloseByIndicesProps = {
	citySearchIndex?: any;
	onReceiveCloseByCities?: (...args: any[]) => any;
	fetchNearbyCities?: boolean;
};

class CloseByIndices extends Component<CloseByIndicesProps> {
	componentDidUpdate(prevProps: CloseByIndicesProps) {
		const {
			citySearchIndex,
			onReceiveCloseByCities,
			// @ts-expect-error TS(2339): Property 'closeByCityCodes' does not exist on type... Remove this comment to see the full error message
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
				// @ts-expect-error TS(7031): Binding element 'hits' implicitly has an 'any' typ... Remove this comment to see the full error message
				.then(({ hits }) => {
					const topFiveNearByCityCodes = hits.map(
						({ cityCode }: any) => cityCode,
					);
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					onReceiveCloseByCities(topFiveNearByCityCodes);
				});
		}
	}

	render() {
		return null;
	}
}

const mapStateToProps = (state: any) => ({
	closeByCityCodes: getCloseByCityCodes(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	onReceiveCloseByCities: (cityCodes: any) => {
		dispatch(receiveCloseByCities(cityCodes));
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(CloseByIndices);
