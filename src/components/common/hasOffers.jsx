import PropTypes from 'prop-types';
import React from 'react';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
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
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		location: PropTypes.object.isRequired,
	};

	componentDidMount() {
		const { cookies, location } = this.props;
		const hasofferTransactionId =
			location.query[HASOFFER_TRANSACTION_ID_KEY];
		const hasofferOfferId = location.query[HASOFFER_OFFER_ID_KEY];
		if (hasofferOfferId && hasofferTransactionId) {
			cookies.set(
				HASOFFER_TRANSACTION_ID_COOKIE_KEY,
				hasofferTransactionId,
				{ maxAge: TIME_ONE_MONTH, path: '/' },
			);
			cookies.set(HASOFFER_OFFER_ID_COOKIE_KEY, hasofferOfferId, {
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
	location: ownProps.location,
});
const connectHasOffers = withRouter(connect(mapStateToProps)(HasOffers));

export default withCookies(connectHasOffers);
