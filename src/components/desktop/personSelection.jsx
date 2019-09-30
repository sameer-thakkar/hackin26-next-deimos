import React from 'react';
import PersonNumberPicker from './personNumberPicker';
import Gen from 'Utils/gen';
import BookingUtils from 'Utils/bookingUtils';
import PersonSelectionBase from '../common/personSelection';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from '../core/common/conditional';

export default class PersonSelection extends PersonSelectionBase {
	getNonGroupComponents() {
		const {
			finalProfilePersons,
			selectionMap,
			currency,
			tourGroupId,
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
						cutPrice={
							hasDiscount
								? Gen.formatPrice(originalPrice, currency)
								: ''
						}
						onSelectionChange={this.handleSelectionChange}
						key={index}
						id={tourGroupId}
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
				<LSpan className='non-group-selection-heading'>
					{strings.CP_GUEST_DETAILS}
				</LSpan>
				<Conditional if={this.getTotalSelections() < minNumber}>
					<div className='validation-text'>
						<LSpan>
							{strings.formatString(
								strings.CP_VALIDATION_TEXT,
								minNumber,
								minNumber > 1 ? 'tickets' : 'ticket',
							)}
						</LSpan>
					</div>
				</Conditional>
				{nonGroupComponents}
			</div>
		);
	}
}
