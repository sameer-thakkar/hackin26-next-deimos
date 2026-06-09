import React from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';

import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getSelectedNumberFromMap } from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getProfileText } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getMinMaxPaxForPaxType,
	getRemainingAvailabilityForPersonType,
	getRemainingForPersonTypeText,
	getSharedRemainingAvailability,
} from 'Utils/pricingUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { PAGE_TYPE } from 'Constants/constants';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';
import PersonSelectionBase from '../common/personSelection';

import PersonNumberPicker from './personNumberPicker';

const NonGroupComponentsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
`;

type Props = React.ComponentProps<typeof PersonSelectionBase> & {
	intl: TIntlAdapter<string, string>;
};

class PersonSelectionElements extends PersonSelectionBase {
	declare props: Props;

	showErrorFlag = false;

	getNonGroupComponents() {
		const {
			intl,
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
			showScarcityBooster,
			paxTypes,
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
					description || getProfileText(ageFrom, ageTo, intl);

				return (
					<PersonNumberPicker
						intl={intl}
						personType={type}
						displayName={
							paxTypes?.[type]?.displayName || displayName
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
						showScarcityBooster={showScarcityBooster}
					/>
				);
			},
		);
	}

	greaterThanMaxSelectionAttempted = ({
		value,
		personType,
		maxPax,
	}: {
		value: number;
		personType: string;
		maxPax: number;
	}) => {
		const { intl } = this.props;
		// @ts-expect-error TS(2339): Property 'paxValidation' does not exist on type 'R... Remove this comment to see the full error message
		const { paxAvailability, selectionMap, paxValidation, tour, paxTypes } =
			this.props;

		const { maxPax: tourMaxPax } = tour;

		const availableTickets = getRemainingAvailabilityForPersonType({
			paxAvailability,
			personType: personType!,
		});

		const remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: personType!,
			intl,
		});

		const selectedPax = 0;
		const totalPaxSum = Object.values(selectionMap).reduce(
			(accumulator: number, currentValue: any) =>
				accumulator + currentValue,
			selectedPax,
		);

		if (maxPax && availableTickets > maxPax) {
			if (totalPaxSum === maxPax && maxPax === tourMaxPax) {
				const errorMessage = intl.formatMessage(
					'COMMON_PAX_AVAILABILITY',
					maxPax,
				);
				notify.show({
					text: errorMessage,
					type: 'error',
					timeout: 2000,
				});
			} else {
				if (maxPax === paxValidation[personType].maxPax) {
					const errorMessage = intl.formatMessage(
						'PAX_AVAILABILITY',
						maxPax,
						paxTypes?.[personType]?.displayName ??
							paxValidation[personType]?.displayName,
					);
					notify.show({
						text: errorMessage,
						type: 'error',
						timeout: 2000,
					});
				} else {
					const errorMessage =
						availableTickets === totalPaxSum
							? intl.formatMessage(
									'VPVI_TICKETS_LEFT',
									availableTickets,
							  )
							: intl.formatMessage(
									'COMMON_PAX_AVAILABILITY',
									totalPaxSum,
							  );

					notify.show({
						text: errorMessage,
						type: 'error',
						timeout: 2000,
					});
				}
			}

			return;
		}

		if (paxAvailability.length <= 1) {
			const remaining = getSharedRemainingAvailability(paxAvailability);
			const total = Object.values(
				selectionMap as Record<string, number>,
			).reduce((accSum, selectionValue) => selectionValue + accSum, 0);
			if (total >= remaining) {
				notify.show({
					// @ts-ignore-next-line. To be fixed by the code owner
					text: remainingText,
					type: 'error',
					timeout: 2000,
				});
			}
		} else if (value >= availableTickets) {
			notify.show({
				// @ts-ignore-next-line. To be fixed by the code owner
				text: remainingText,
				type: 'error',
				timeout: 2000,
			});
		}
	};

	render() {
		const { intl } = this.props;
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
								? intl.formatMessage(
										'CP_VALIDATION_TEXT.PLURAL',
										tourMinPax,
								  )
								: intl.t('CP_VALIDATION_TEXT.SINGULAR')}
						</LSpan>
					</Text>
				</Conditional>
				<NonGroupComponentsContainer>
					{nonGroupComponents}
				</NonGroupComponentsContainer>
			</Container>
		);
	}
}

const mapStateToProps = (state: any) => ({
	paxTypes: getAllPaxTypes(state),
	lang: getCurrentLanguageCode(state),
});

const ConnectedPersonSelection = ((ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	return (
		<PersonSelectionElements
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
}) as React.ComponentType<Omit<Props, 'paxTypes'>>;

const PersonSelection = (props: Omit<Props, 'intl' | 'paxTypes'>) => {
	const intl = useIntlAdapter() as TIntlAdapter<string, string>;
	return <ConnectedPersonSelection {...props} intl={intl} />;
};

export default PersonSelection;
