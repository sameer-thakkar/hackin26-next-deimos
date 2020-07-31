import React from 'react';
import PropTypes from 'prop-types';
import { trackPageView } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

export default class ProductMainSelect extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object,
		currentCity: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
		seatSVG: PropTypes.string,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
	};

	componentDidMount() {
		const { product, onTimeChange, pricing } = this.props;
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			'Flow Type': flowType,
		});
		if (product) {
			onTimeChange(null);
		}
	}

	onDateChange = date => {
		const { onDateChange } = this.props;
		onDateChange(date);
	};
}
