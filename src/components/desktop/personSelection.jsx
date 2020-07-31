import React from 'react';
import PersonNumberPicker from './personNumberPicker';
import Gen from 'Utils/gen';
import BookingUtils from 'Utils/bookingUtils';
import PersonSelectionBase from '../common/personSelection';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';
import { Container, TextBlock as Text } from '@headout/aer';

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
				finalPricePerson,
				index,
			) => {
				const { type, price, ageFrom, ageTo, displayName, description } = finalPricePerson;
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
			<Container direction='column' className='w-full'>
				<Conditional if={this.getTotalSelections() < minNumber}>
					<Text
						size='2'
						color='rhapsody'
						tailwind='mb-4'
						weight='bold'
						style={{ marginTop: -24 }}
					>
						<LSpan>
							{minNumber > 1
								? strings.formatString(
										strings.CP_VALIDATION_TEXT.PLURAL,
										minNumber,
								  )
								: strings.CP_VALIDATION_TEXT.SINGULAR}
						</LSpan>
					</Text>
				</Conditional>
				{nonGroupComponents}
			</Container>
		);
	}
}
