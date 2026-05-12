import React from 'react';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import NumberPicker from 'Components/common/numberPicker';
import PersonNumberPickerBase from 'Components/common/personNumberPicker';
import { PaxLevelBooster } from 'Components/common/scarcityBoosters/PaxLevelBooster';

import { LightningSvg } from 'Assets/svg/desktop/lightning';

import { getPaxLevelTicketsRemainingBooster } from 'Hooks/useScarcityBoosters';
import { isBroadwayShow } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getRemainingForPersonTypeText } from 'Utils/pricingUtils';
import type { TIntlAdapter } from 'I18n/types';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

type Props = React.ComponentProps<typeof PersonNumberPickerBase> & {
	intl: TIntlAdapter<string, string>;
};

const PriceWrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: end;
`;

const FinalPriceContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	column-gap: 0.25rem;

	p {
		color: ${colors.GREY_DS.G2};
	}
`;

const OriginalPriceContainer = styled.div`
	margin-top: 0.5rem;

	p {
		text-decoration: line-through;
	}
`;

const RemainingPaxCount = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY_DS.G2};

	svg {
		height: 0.75rem;
		width: 0.75rem;
		margin-right: 0.125rem;
	}
	span {
		height: 0.25rem;
		width: 0.25rem;
		background-color: ${colors.GREY_DS.G5};
		border-radius: 100%;
		margin: 0 0.375rem;
	}
`;

export default class PersonNumberPicker extends PersonNumberPickerBase {
	declare props: Props;

	onChange = (selectedItem: any) => {
		const { onSelectionChange, personType } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onSelectionChange(personType, Number(selectedItem));
	};

	componentDidMount() {
		super.componentDidMount();
		this.checkBroadwayDefaultSelection();
	}

	findSelectedIndex = (options: any, selectedNumber: any) => {
		let selectedIndex = -1;
		for (let i = 0; i < options.length; i++) {
			if (options[i].value === selectedNumber) {
				selectedIndex = i;
				break;
			}
		}
		return selectedIndex;
	};

	generateOptionsList = (min: any, max: any) => {
		const options = [];
		const { id } = this.props;

		for (let i = min; i <= max; i++) {
			// eslint-disable-next-line no-continue
			if (isBroadwayShow(id) && i % 2 === 1) continue;
			options.push({ value: i, label: i });
		}
		if (max < 10) {
			for (let i = max + 1; i <= 10; i++) {
				// eslint-disable-next-line no-continue
				if (isBroadwayShow(id) && i % 2 === 1) continue;
				options.push({ value: i, label: i, isDisabled: true });
			}
		}
		return options;
	};

	checkBroadwayDefaultSelection() {
		const { id, selectedNumber } = this.props;
		if (isBroadwayShow(id) && selectedNumber < 2) {
			this.onChange({ value: 2, label: 2 });
		} else if (isBroadwayShow(id) && selectedNumber % 2 === 1) {
			this.onChange({
				value: selectedNumber - 1,
				label: selectedNumber - 1,
			});
		}
	}

	renderPricingItem() {
		const intl = this.props.intl;
		const {
			price,
			// @ts-expect-error TS(2339): Property 'originalPrice' does not exist on type 'R... Remove this comment to see the full error message
			originalPrice,
			// @ts-expect-error TS(2339): Property 'hasDiscount' does not exist on type 'Rea... Remove this comment to see the full error message
			hasDiscount,
			// @ts-expect-error TS(2339): Property 'currency' does not exist on type 'Readon... Remove this comment to see the full error message
			currency,
			displayName,
			profileText,
			minNumber: min,
			maxNumber: max,
			selectedNumber,
			isPriceFromBreakup,
			paxAvailability,
			personType,
			greaterThanMaxSelectionAttempted,
			cardIndex,
			showScarcityBooster,
		} = this.props;

		const totalPrice = isPriceFromBreakup
			? price
			: price * Math.max(selectedNumber, 1);
		const totalOrignalPrice = isPriceFromBreakup
			? originalPrice
			: originalPrice * Math.max(selectedNumber, 1);

		const remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: personType!,
			intl,
		});

		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS && showScarcityBooster;

		const {
			remaining,
			shouldShowTicketsRemainingBooster,
			hasSharedInventory,
		} = getPaxLevelTicketsRemainingBooster({
			inventory: { paxAvailability },
			personType: personType!,
		});

		return (
			<Container justify='between' tailwind='w-full'>
				<ContainerItem width='1/2'>
					<Container
						data-qa-marker={`pax-details-${cardIndex + 1}`}
						direction='col'
						justify='center'
					>
						<ContainerItem>
							<Text
								className='block'
								color={colors.GREY_DS.G2}
								typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
							>
								{displayName}
							</Text>
							<Conditional
								if={
									remainingText &&
									remainingText !==
										intl.t('CVRB.SELL_OUT_SOON') &&
									paxAvailability.length > 1 &&
									!usingScarcityBoosters
								}
							>
								<RemainingPaxCount>
									<span></span>
									<LightningSvg />
									<Text
										className='block'
										color={colors.GREY_DS.G2}
										typeSetLabel={
											TYPE_LABELS.UI_LABEL_SMALL
										}
									>
										{remainingText}
									</Text>
								</RemainingPaxCount>
							</Conditional>
						</ContainerItem>

						<ContainerItem tailwind='mt-1'>
							<Text
								className='block'
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
								color={colors.GREY_DS.G3}
							>
								{profileText}
							</Text>
						</ContainerItem>
						<Conditional
							if={
								usingScarcityBoosters &&
								shouldShowTicketsRemainingBooster &&
								!hasSharedInventory
							}
						>
							<ContainerItem tailwind='mt-1'>
								<PaxLevelBooster
									ticketCount={remaining}
									sharedInventory={false}
								/>
							</ContainerItem>
						</Conditional>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/6' tailwind='ml-3'>
					<Container tailwind='w-full justify-end'>
						<NumberPicker
							minValue={min}
							maxValue={max}
							value={selectedNumber}
							onChange={this.onChange}
							greaterThanMaxSelectionAttempted={value =>
								greaterThanMaxSelectionAttempted?.({
									value,
									personType: personType ?? '',
									maxPax: max as number,
								})
							}
						/>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/4' tailwind='ml-3 justify-end relative'>
					<PriceWrapper>
						<FinalPriceContainer>
							<Text
								typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
								className='block'
								color={
									selectedNumber
										? colors.GREY_DS.G2
										: colors.GREY_DS.G4a
								}
							>
								{formatPrice(totalPrice, currency)}
							</Text>
						</FinalPriceContainer>

						<Conditional if={hasDiscount}>
							<OriginalPriceContainer>
								<Text
									color={colors.GREY_DS.G4}
									typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
									className='block'
								>
									{formatPrice(totalOrignalPrice, currency)}
								</Text>
							</OriginalPriceContainer>
						</Conditional>
					</PriceWrapper>
				</ContainerItem>
			</Container>
		);
	}

	render() {
		return <ContainerItem>{this.renderPricingItem()}</ContainerItem>;
	}
}
