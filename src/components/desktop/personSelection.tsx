import React from 'react';

import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';

import { notify } from 'Components/common/notify';

import { getSelectedNumberFromMap } from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatPrice, getProfileText } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getMinMaxPaxForPaxType,
	getRemainingAvailabilityForPersonType,
	getRemainingForPersonTypeText,
	getSharedRemainingAvailability,
} from 'Utils/pricingUtils';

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
			paxAvailability,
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
						cardIndex={index}
						id={tourGroupId}
						paxAvailability={paxAvailability}
						greaterThanMaxSelectionAttempted={
							this.greaterThanMaxSelectionAttempted
						}
					/>
				);
			},
		);
	}

	greaterThanMaxSelectionAttempted = ({
		value,
		personType,
	}: {
		value: number;
		personType: string;
	}) => {
		const { paxAvailability, selectionMap } = this.props;
		const availableTickets = getRemainingAvailabilityForPersonType({
			paxAvailability,
			personType: personType!,
		});
		const remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: personType!,
		});

		if (paxAvailability.length <= 1) {
			const remaining = getSharedRemainingAvailability(paxAvailability);
			const total = Object.values(
				selectionMap as Record<string, number>,
			).reduce((accSum, selectionValue) => selectionValue + accSum, 0);
			if (total >= remaining) {
				notify.show(remainingText, 'error', 2000);
			}
		} else if (value >= availableTickets) {
			notify.show(remainingText, 'error', 2000);
		}
	};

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
