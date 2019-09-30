import React from 'react';
import PropTypes from 'prop-types';
import { SALES_TRACKER_ID } from 'Constants/constants';
import LogUtils from 'Utils/logUtils';

class LiveChatSalesTracker extends React.Component {
	static propTypes = {
		id: PropTypes.number,
		amount: PropTypes.number,
	};
	componentDidMount() {
		const { id, amount } = this.props;
		/* eslint-disable */
		try {
			var custom_variables = [
				{ name: '__order_id', value: String(id) },
				{ name: '__order_price', value: amount },
			];
			LC_API.trigger_sales_tracker(SALES_TRACKER_ID, custom_variables);
		} catch (error) {
			LogUtils.error('LiveChat sales tracker error:', error);
		}
		/* eslint-enable */
	}
	render() {
		return null;
	}
}
export default LiveChatSalesTracker;
