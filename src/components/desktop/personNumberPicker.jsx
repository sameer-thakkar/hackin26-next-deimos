import React from 'react';

import { Container, ContainerItem, TextBlock as Text } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import NumberPicker from 'Components/common/numberPicker';
import PersonNumberPickerBase from 'Components/common/personNumberPicker';

import { isBroadwayShow } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/gen';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export default class PersonNumberPicker extends PersonNumberPickerBase {
	onChange = selectedItem => {
		const { onSelectionChange, personType } = this.props;
		onSelectionChange(personType, Number(selectedItem));
	};

	componentDidMount() {
		super.componentDidMount();
		this.checkBroadwayDefaultSelection();
	}

	findSelectedIndex = (options, selectedNumber) => {
		let selectedIndex = -1;
		for (let i = 0; i < options.length; i++) {
			if (options[i].value === selectedNumber) {
				selectedIndex = i;
				break;
			}
		}
		return selectedIndex;
	};

	generateOptionsList = (min, max) => {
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
		const {
			price,
			originalPrice,
			hasDiscount,
			currency,
			displayName,
			profileText,
			minNumber: min,
			maxNumber: max,
			selectedNumber,
		} = this.props;

		const totalPrice = price * Math.max(selectedNumber, 1);
		const totalOrignalPrice = originalPrice * Math.max(selectedNumber, 1);
		return (
			<Container justify='between' tailwind='mb-3 w-full'>
				<ContainerItem width='1/2'>
					<Container direction='col' justify='center'>
						<ContainerItem>
							<Text
								className='block'
								color={colors.GREY_DS.G2}
								typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
							>
								{displayName}
							</Text>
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
					</Container>
				</ContainerItem>

				<ContainerItem width='1/6' tailwind='ml-3'>
					<Container tailwind='w-full justify-end'>
						<NumberPicker
							minValue={min}
							maxValue={max}
							value={selectedNumber}
							onChange={this.onChange}
						/>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/4' tailwind='ml-3 justify-end'>
					<Container direction='col' justify='center' align='end'>
						<ContainerItem>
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
						</ContainerItem>

						<Conditional if={hasDiscount}>
							<ContainerItem tailwind='mt-1'>
								<Text
									color={colors.GREY_DS.G4}
									tailwind='line-through'
									typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
									className='block'
								>
									{formatPrice(totalOrignalPrice, currency)}
								</Text>
							</ContainerItem>
						</Conditional>
					</Container>
				</ContainerItem>
			</Container>
		);
	}

	render() {
		return <ContainerItem>{this.renderPricingItem()}</ContainerItem>;
	}
}
