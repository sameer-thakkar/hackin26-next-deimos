import React from 'react';
import { withCookies } from 'react-cookie';
import PricingUtils from 'Utils/pricingUtils';
import VariantTimeSelectionBase from '../common/variantTimeSelection';
import SeatingChart from '../common/seatingChart';
import SlotSelection from './slotSelection';

class VariantTimeSelection extends VariantTimeSelectionBase {
	componentWillReceiveProps(nextProps) {
		if (this.props.date !== nextProps.date) {
			this.setState(Object.assign({}, this.initialState));
		}
	}

	onVariantHover = (tourId, time) => {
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
			highlightedTour = PricingUtils.getTour(pricing, highlightedTourId);
		}
		return (
			<div className='variant-time-selection-wrapper'>
				<div className='variant-seat-times-wrapper'>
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
								{highlightedTour ? (
									<span>{highlightedTour.get('name')}</span>
								) : null}
							</div>
						</div>
					) : null}
					<SlotSelection
						pricing={pricing}
						filteredTime={filteredTime}
						date={date}
						onTimeChange={onTimeChange}
						onSlotChange={onSlotChange}
						onVariantHover={this.onVariantHover}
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

export default withCookies(VariantTimeSelection);
