import React from 'react';
import PropTypes from 'prop-types';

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
		this.props.onTimeChange(null);
	}

	onDateChange = date => {
		const { onDateChange } = this.props;
		onDateChange(date);
	};

	componentName = 'product-select-page';
}
