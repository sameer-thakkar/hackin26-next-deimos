import React from 'react';

import { Container, TextBlock as Text } from '@headout/aer';

import { getSelectedNumberFromMap } from 'Utils/bookingUtils';
import { formatPrice, getProfileText } from 'Utils/gen';
import { getMinMaxPaxForPaxType } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';
import PersonSelectionBase from '../common/personSelection';

import PersonNumberPicker from './personNumberPicker';

export default class PersonSelection extends PersonSelectionBase {
	showErrorFlag = false;

	getNonGroupComponents() {
		const {
			finalProfilePersons,
			selectionMap,
			currency,
			tourGroupId,
			paxValidation,
			paxAvailability,
			tour,
		} = this.props;

		return finalProfilePersons.map((finalPricePerson, index) => {
			const { type, listingPrice, retailPrice } = finalPricePerson;
			const { ageFrom, ageTo, displayName, description } =
				paxValidation?.[type] || {};

			const { minPax, maxPax } = getMinMaxPaxForPaxType({
				paxAvailability,
				paxValidation,
				paxType: type,
				selectionMap,
				tour,
			});

			const hasDiscount = retailPrice > listingPrice;
			const profileText = description || getProfileText(ageFrom, ageTo);

			return (
				<PersonNumberPicker
					personType={type}
					displayName={
						strings.CP_PERSON_TYPES[type]?.singular || displayName
					}
					profileText={profileText}
					selectedNumber={
						getSelectedNumberFromMap(type, selectionMap) || 0
					}
					minNumber={minPax}
					maxNumber={maxPax}
					price={listingPrice}
					originalPrice={retailPrice}
					hasDiscount={hasDiscount}
					currency={currency}
					cutPrice={
						hasDiscount ? formatPrice(retailPrice, currency) : ''
					}
					onSelectionChange={(personType, val) => {
						if (val >= tour.minPax) {
							this.showErrorFlag = true;
						}
						this.handleSelectionChange(personType, val);
					}}
					key={index}
					id={tourGroupId}
				/>
			);
		});
	}

	render() {
		const nonGroupComponents = this.getNonGroupComponents();
		const { tour, hideValidationText } = this.props;
		const { minPax: tourMinPax } = tour;

		return (
			<Container direction='column' className='w-full'>
				<Conditional
					if={
						!hideValidationText &&
						this.getTotalSelections() < tourMinPax &&
						this.showErrorFlag
					}
				>
					<Text
						size='2'
						color='rhapsody'
						tailwind='mb-4'
						weight='bold'
						style={{ marginTop: -24 }}
					>
						<LSpan>
							{tourMinPax > 1
								? strings.formatString(
										strings.CP_VALIDATION_TEXT.PLURAL,
										tourMinPax,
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
