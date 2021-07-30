import React from 'react';
import PersonNumberPickerBase from '../common/personNumberPicker';
import Conditional from '../common/conditional';

import {
	Container,
	ContainerItem,
	Dropdown,
	TextBlock as Text,
} from '@headout/aer';

import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import { isBroadwayShow } from 'Utils/bookingUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

export default class PersonNumberPicker extends PersonNumberPickerBase {
	onChange = selectedItem => {
		const { onSelectionChange, personType } = this.props;
		onSelectionChange(personType, Number(selectedItem.value));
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
			cutPrice,
			displayName,
			profileText,
			minNumber: min,
			maxNumber: max,
			selectedNumber,
		} = this.props;
		const options = this.generateOptionsList(min, max);
		const selectedIndex = this.findSelectedIndex(options, selectedNumber);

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

				<ContainerItem width='1/4' tailwind='ml-3 justify-end pr-3'>
					<Container direction='col' justify='center' align='end'>
						<ContainerItem>
							<Text
								typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
								className='block'
								color={colors.GREY_DS.G2}
							>
								{price}
							</Text>
						</ContainerItem>

						<Conditional if={cutPrice}>
							<ContainerItem tailwind='mt-1'>
								<Text
									color={colors.GREY_DS.G4}
									tailwind='line-through'
									typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
									className='block'
								>
									{cutPrice}
								</Text>
							</ContainerItem>
						</Conditional>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/8' tailwind='ml-3 justify-end'>
					<Container tailwind='w-full justify-end'>
						<Dropdown
							value={options[selectedIndex]}
							options={options}
							handleChange={this.onChange}
							iconSrc={chevronDown}
							color={colors.GREY_DS.G2}
						/>
					</Container>
				</ContainerItem>
			</Container>
		);
	}

	render() {
		return <ContainerItem>{this.renderPricingItem()}</ContainerItem>;
	}
}
