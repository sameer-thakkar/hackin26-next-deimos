import React from 'react';

import TourSlotsListBase from '../common/tourSlotsList';

import TourSlotsComponent from './tourSlotsComponent';

export default class TourSlotsList extends TourSlotsListBase {
	getTourSlotsComponents() {
		const { clickedTourId } = this.props;
		return (this as any).sortedTourSlotsProps.map(
			(tourSlotsProps: any, index: any) => {
				const { tour } = tourSlotsProps;
				const { id } = tour;
				const isHidden = clickedTourId && id !== clickedTourId;
				return (
					<div
						className={`tour-slots-outer-wrapper ${
							isHidden ? 'hidden' : ''
						}`}
						key={index}
						onMouseLeave={() => {
							this.props.onTourHover && this.props.onTourHover(0);
						}}
						onMouseEnter={time => {
							this.props.onTourHover &&
								this.props.onTourHover(tour?.id, time);
						}}
					>
						<TourSlotsComponent {...tourSlotsProps} />
					</div>
				);
			},
		);
	}
	render() {
		return (
			<div className='tour-slots-list-wrapper'>
				<div className='tour-slots-scrolling-wrapper'>
					{this.getTourSlotsComponents()}
				</div>
			</div>
		);
	}
}
