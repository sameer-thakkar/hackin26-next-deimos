import PropTypes from 'prop-types';
import React from 'react';
import cookie from 'js-cookie';
import {withRouter} from 'next/router';
import { connect } from 'react-redux';
import {
	HASOFFER_OFFER_ID_COOKIE_KEY,
	HASOFFER_OFFER_ID_KEY,
	HASOFFER_TRANSACTION_ID_COOKIE_KEY,
	HASOFFER_TRANSACTION_ID_KEY,
} from 'Constants/constants';
import LogUtils from 'Utils/logUtils';

const TIME_ONE_MONTH = 30 * 24 * 3600; // in secs

class HasOffers extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
	};

	componentDidMount() {
		const { location } = this.props;
		const hasofferTransactionId =
			location.query[HASOFFER_TRANSACTION_ID_KEY];
		const hasofferOfferId = location.query[HASOFFER_OFFER_ID_KEY];
		if (hasofferOfferId && hasofferTransactionId) {
			cookie.set(
				HASOFFER_TRANSACTION_ID_COOKIE_KEY,
				hasofferTransactionId,
				{ maxAge: TIME_ONE_MONTH, path: '/' },
			);
			cookie.set(HASOFFER_OFFER_ID_COOKIE_KEY, hasofferOfferId, {
				maxAge: TIME_ONE_MONTH,
				path: '/',
			});
		}
	}

	componentDidCatch(err, errInfo) {
		LogUtils.error(err, errInfo);
	}

	render() {
		return null;
	}
}

const mapStateToProps = (state, ownProps) => ({
	location: ownProps.router,
});
const connectHasOffers = withRouter(connect(mapStateToProps, null)(HasOffers));

export default connectHasOffers;
