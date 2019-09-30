import React from 'react';
import PersonNumberPicker from './personNumberPicker';
import Gen from 'Utils/gen';
import BookingUtils from 'Utils/bookingUtils';
import PersonSelectionBase from 'Components/common/personSelection';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

export default class PersonSelection extends PersonSelectionBase {
	getNonGroupComponents() {
		const {
			finalProfilePersons,
			tourGroupId,
			selectionMap,
			currency,
		} = this.props;
		const originalPriceMap = this.getOriginalPriceMap();
		return finalProfilePersons.map(
			(
				{ type, price, ageFrom, ageTo, displayName, description },
				index,
			) => {
				const originalPrice = BookingUtils.getSelectedNumberFromMap(
					type,
					originalPriceMap,
				);
				const hasDiscount = originalPrice > price;
				const profileText =
					description || Gen.getProfileText(ageFrom, ageTo);

				return (
					<PersonNumberPicker
						id={tourGroupId}
						personType={type}
						displayName={
							strings.CP_PERSON_TYPES[type].singular ||
							displayName
						}
						profileText={profileText}
						selectedNumber={
							BookingUtils.getSelectedNumberFromMap(
								type,
								selectionMap,
							) || 0
						}
						minNumber={this.getMinNumber()}
						maxNumber={this.getMaxNumber()}
						price={Gen.formatPrice(price, currency)}
						priceNum={price}
						currency={currency}
						cutPrice={hasDiscount ? originalPrice : 0}
						onSelectionChange={this.handleSelectionChange}
						key={index}
					/>
				);
			},
		);
	}

	render() {
		const nonGroupComponents = this.getNonGroupComponents();
		const { minNumber } = this.props;
		return (
			<div className='non-group-selection-wrapper'>
				{this.getTotalSelections() < minNumber ? (
					<div className='validation-text'>
						<LSpan>
							{strings.formatString(
								strings.CP_VALIDATION_TEXT,
								minNumber,
								minNumber > 1 ? 'tickets' : 'ticket',
							)}
						</LSpan>
					</div>
				) : null}
				{nonGroupComponents}
			</div>
		);
	}
}
