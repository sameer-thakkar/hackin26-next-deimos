import React from 'react';
import GroupNumberPicker from './groupNumberPicker';
import { formatPrice } from 'Utils/gen';
import GroupSelectionBase from '../common/groupSelection';

export default class GroupSelection extends GroupSelectionBase {
	getGroupComponent() {
		const {
			finalProfileGroups,
			currency,
			groupSize,
			minNumber,
			maxNumber,
			onGroupSizeChange,
		} = this.props;
		const originalPriceMap = this.getOriginalPriceMap();
		const groupSizeAndPrices = finalProfileGroups
			.map(({ people, price }) => {
				const cutPrice = originalPriceMap.get(people) || 0;
				const hasDiscount = cutPrice > price;
				return {
					size: people,
					price: formatPrice(price, currency),
					cutPrice: hasDiscount ? cutPrice : '',
				};
			})
			.toArray();
		return (
			<GroupNumberPicker
				groupSizeAndPrices={groupSizeAndPrices}
				selectedSize={groupSize}
				minNumber={minNumber}
				maxNumber={maxNumber}
				onGroupSizeChange={onGroupSizeChange}
			/>
		);
	}
}
