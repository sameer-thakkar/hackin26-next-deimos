import React from 'react';
import PropTypes from 'prop-types';
import { Cookies } from 'react-cookie';
import { List } from 'immutable';
import SeatmapUtils from 'Utils/seatmapUtils';

class VariantTimeSelection extends React.Component {
	static propTypes = {
		seatSVG: PropTypes.string,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		filteredTime: PropTypes.string,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		highlightedTourId: 0,
		clickedTourId: 0,
		seatmapData: new List(),
	};

	componentWillReceiveProps(nextProps) {
		if (this.props.date !== nextProps.date) {
			this.setState({
				highlightedTourId: 0,
				clickedTourId: 0,
				seatmapData: new List(),
			});
		}
	}

	onSvgClick = tourId => {
		this.setState({
			highlightedTourId: Number(tourId),
			clickedTourId: Number(tourId),
			seatmapData: this.getCorrespondingSeatMapData(tourId),
		});
	};

	onSvgHover = tourId => {
		if (
			!(
				this.state.clickedTourId ||
				this.state.highlightedTourId === Number(tourId)
			)
		) {
			this.setState({
				highlightedTourId: Number(tourId),
				seatmapData: this.getCorrespondingSeatMapData(tourId),
			});
		}
	};

	getCorrespondingSeatMapData(tourId, time) {
		const { availableSeatsMap, date } = this.props;
		return SeatmapUtils.filterSeatMapBySlot({
			availableSeatsMap,
			date,
			time,
			tourId,
		});
	}
}

export default VariantTimeSelection;
