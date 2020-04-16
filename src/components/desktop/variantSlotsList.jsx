import React from 'react';
import VariantSlotsListBase from '../common/variantSlotsList';
import VariantSlotsComponent from './variantSlotsComponent';

export default class VariantSlotsList extends VariantSlotsListBase {
	getVariantSlotsComponents() {
		const { clickedTourId } = this.props;
		return this.sortedVariantSlotsProps.map((variantSlotsProps, index) => {
			const { tour } = variantSlotsProps;
			const { id } = tour;
			const isHidden = clickedTourId && id !== clickedTourId;
			return (
				<div
					className={`variant-slots-outer-wrapper ${
						isHidden ? 'hidden' : ''
					}`}
					key={index}
					onMouseLeave={() => this.props.onVariantHover(0)}
					onMouseEnter={time =>
						this.props.onVariantHover(tour.get('id'), time)
					}
				>
					<VariantSlotsComponent {...variantSlotsProps} />
				</div>
			);
		});
	}
	render() {
		return (
			<div className='variant-slots-list-wrapper'>
				<div className='variant-slots-scrolling-wrapper'>
					{this.getVariantSlotsComponents()}
				</div>
			</div>
		);
	}
}
