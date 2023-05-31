import React from 'react';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { Container, TextBlock as Text } from '@headout/aer';

import { getSelectedNumberFromMap } from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatPrice, getProfileText } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getMinMaxPaxForPaxType } from 'Utils/pricingUtils';

import { PAGE_TYPE } from 'Constants/constants';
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
			// @ts-expect-error TS(2339): Property 'paxValidation' does not exist on type 'R... Remove this comment to see the full error message
			paxValidation,
			// @ts-expect-error TS(2339): Property 'paxAvailability' does not exist on type ... Remove this comment to see the full error message
			paxAvailability,
			// @ts-expect-error TS(2339): Property 'tour' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			tour,
			product,
			breakup,
		} = this.props;

		const { livePricingSupported } = product ?? {};
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		let breakupByPaxType: { [k: string]: any } = {};
		if (isLivePricingEnabled && breakup) {
			breakupByPaxType = getBookingPriceBreakupByPaxType(
				breakup,
				tour.id,
			);
		}
		return finalProfilePersons.map(
			(finalPricePerson: any, index: number) => {
				const {
					type,
					listingPrice: inventoryListingPrice,
					retailPrice: inventoryRetailPrice,
				} = finalPricePerson;
				const breakupPaxObject = breakupByPaxType[type];

				const {
					listingPrice: breakupListingPrice,
					retailPrice: breakupRetailPrice,
				} = breakupPaxObject ?? {};
				const { ageFrom, ageTo, displayName, description } =
					paxValidation?.[type] || {};

				const { minPax, maxPax } = getMinMaxPaxForPaxType({
					paxAvailability,
					paxValidation,
					paxType: type,
					selectionMap,
					tour,
				});

				const isPriceFromBreakup =
					isLivePricingEnabled && breakupPaxObject;

				const listingPrice = isPriceFromBreakup
					? breakupListingPrice
					: inventoryListingPrice;
				const retailPrice = isPriceFromBreakup
					? breakupRetailPrice
					: inventoryRetailPrice;

				const hasDiscount = retailPrice > listingPrice;
				const profileText =
					description || getProfileText(ageFrom, ageTo);

				return (
					<PersonNumberPicker
						personType={type}
						displayName={
							strings.CP_PERSON_TYPES[type]?.singular ||
							displayName
						}
						profileText={profileText}
						selectedNumber={
							getSelectedNumberFromMap(type, selectionMap) || 0
						}
						isPriceFromBreakup={isPriceFromBreakup}
						minNumber={minPax}
						maxNumber={maxPax}
						price={listingPrice}
						// @ts-expect-error TS(2769): No overload matches this call.
						originalPrice={retailPrice}
						hasDiscount={hasDiscount}
						currency={currency}
						livePricingSupported={isLivePricingEnabled}
						cutPrice={
							hasDiscount
								? formatPrice(retailPrice, currency)
								: ''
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
			},
		);
	}

	render() {
		const nonGroupComponents = this.getNonGroupComponents();
		// @ts-expect-error TS(2339): Property 'tour' does not exist on type 'Readonly<P... Remove this comment to see the full error message
		const { tour, hideValidationText } = this.props;
		const { minPax: tourMinPax } = tour;

		return (
			<Container direction='column' className='w-full'>
				<Conditional
					if={
						!hideValidationText &&
						(this as any).getTotalSelections() < tourMinPax &&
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
