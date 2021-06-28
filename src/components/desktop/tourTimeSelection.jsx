import React from 'react';
import withCookies from 'HOC/withCookies';
import { getTour } from 'Utils/pricingUtils';
import TourTimeSelectionBase from '../common/tourTimeSelection';
import SeatingChart from '../common/seatingChart';
import SlotSelection from './slotSelection';
import Conditional from 'Components/common/conditional';

class TourTimeSelection extends TourTimeSelectionBase {
	componentWillReceiveProps(nextProps) {
		if (this.props.date !== nextProps.date) {
			this.setState(Object.assign({}, this.initialState));
		}
	}

	onTourHover = (tourId, time) => {
		if (
			!(
				this.state.clickedTourId ||
				this.state.highlightedTourId === Number(tourId)
			)
		) {
			this.setState({
				highlightedTourId: Number(tourId),
				seatmapData: this.getCorrespondingSeatMapData(tourId, time),
			});
		}
	};

	render() {
		const {
			pricing,
			filteredTime,
			date,
			seatSVG,
			onTimeChange,
			onSlotChange,
			availableSeatsMap,
		} = this.props;
		const { highlightedTourId, clickedTourId, seatmapData } = this.state;
		const { tours } = pricing;
		const tourIds = tours.map(tour => tour.get('id')).toArray();
		let highlightedTour = null;
		if (highlightedTourId) {
			highlightedTour = getTour(pricing, highlightedTourId);
		}

		return (
			<div className='tour-time-selection-wrapper'>
				<div className='tour-seat-times-wrapper'>
					{seatSVG ? (
						<div className='seat-map-wrapper'>
							<SeatingChart
								svg={seatSVG}
								className='seat-svg'
								tourIds={tourIds}
								selectedTourId={highlightedTourId}
								seatmapData={seatmapData}
								onSvgClick={this.onSvgClick}
								onSvgHover={this.onSvgHover}
								dynamicallySetHeight={true}
							/>
							<div className='tour-name'>
								<Conditional if={highlightedTour}>
									<span>
										{highlightedTour?.get('variantName')}
									</span>
								</Conditional>
							</div>
						</div>
					) : null}
					<SlotSelection
						pricing={pricing}
						filteredTime={filteredTime}
						date={date}
						onTimeChange={onTimeChange}
						onSlotChange={onSlotChange}
						onTourHover={this.onTourHover}
						availableSeatsMap={availableSeatsMap}
						highlightedTourId={highlightedTourId}
						clickedTourId={clickedTourId}
						onRemoveClickedTour={() => this.onSvgClick(0)}
					/>
				</div>
			</div>
		);
	}
}

export default withCookies(TourTimeSelection);
