import React from 'react';

import { filterSeatMapBySlot } from 'Utils/seatmapUtils';

type Props = {
	seatSVG?: string;
	pricing?: any;
	booking?: any;
	date?: string;
	filteredTime?: string;
	onTimeChange?: (...args: any[]) => any;
	onSlotChange?: (...args: any[]) => any;
	availableSeatsMap?: any;
	cookies?: any;
};

type State = any;

class TourTimeSelection extends React.Component<Props, State> {
	state = {
		highlightedTourId: 0,
		clickedTourId: 0,
		seatmapData: [],
		seatmapLoadStartedTimestamp: 0,
	};

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		if (this.props.date !== nextProps.date) {
			this.setState({
				highlightedTourId: 0,
				clickedTourId: 0,
				seatmapData: [],
			});
		}
	}

	onSvgClick = (tourId: any) => {
		this.setState({
			highlightedTourId: Number(tourId),
			clickedTourId: Number(tourId),
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			seatmapData: this.getCorrespondingSeatMapData(tourId),
		});
	};

	onSvgHover = (tourId: any) => {
		if (
			!(
				this.state.clickedTourId ||
				this.state.highlightedTourId === Number(tourId)
			)
		) {
			this.setState({
				highlightedTourId: Number(tourId),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				seatmapData: this.getCorrespondingSeatMapData(tourId),
			});
		}
	};

	getCorrespondingSeatMapData(tourId: any, time: any) {
		const { availableSeatsMap, date } = this.props;
		return filterSeatMapBySlot({
			availableSeatsMap,
			date,
			time,
			tourId,
		});
	}
}

export default TourTimeSelection;
