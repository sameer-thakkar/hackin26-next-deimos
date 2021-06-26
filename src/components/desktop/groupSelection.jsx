import React from 'react';
import PropTypes from 'prop-types';
import { formatPrice } from 'Utils/gen';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	Dropdown,
	TextBlock as Text,
} from '@headout/aer';
import Conditional from 'Components/common/conditional';
import chevronDown from 'Static/svg/desktop/chevronDown.svg';

const GroupSelection = ({
	originalProfileGroups,
	finalProfileGroups,
	currency,
	minNumber,
	maxNumber,
	groupSize,
	onGroupSizeChange,
}) => {
	const getOriginalPriceMap = React.useCallback(() => {
		let priceMap = new Map();
		originalProfileGroups.map(
			({ people, price }) => (priceMap = priceMap.set(people, price)),
		);

		return priceMap;
	}, [originalProfileGroups]);

	const getAllGroupPrices = React.useCallback(() => {
		const originalPriceMap = getOriginalPriceMap();

		return finalProfileGroups
			.map(groupPriceItem => {
				const people = groupPriceItem.get('people');
				const price = groupPriceItem.get('price');
				const cutPrice = originalPriceMap.get(people) || 0;
				const hasDiscount = cutPrice > price;
				return {
					size: people,
					price: formatPrice(price, currency),
					cutPrice: hasDiscount
						? formatPrice(cutPrice, currency)
						: '',
				};
			})
			.toArray();
	}, [currency, finalProfileGroups, getOriginalPriceMap]);

	const getSelectionOptions = React.useCallback(() => {
		const options = getAllGroupPrices()
			.filter(group => group.size >= minNumber && group.size <= maxNumber)
			.map(group => ({ label: group.size, value: group.size }));

		if (maxNumber < 10) {
			for (let i = maxNumber + 1; i <= 10; i++) {
				options.push({ value: i, label: i, isDisabled: true });
			}
		}

		return options;
	}, [getAllGroupPrices, maxNumber, minNumber]);

	React.useEffect(() => {
		const groupSizes = getSelectionOptions();
		const defaultGroup = groupSizes?.find(group => !group.isDisabled);
		if (defaultGroup) {
			onGroupSizeChange(defaultGroup.value);
		}
	}, [getSelectionOptions, onGroupSizeChange]);

	const getSelectedValue = () => {
		const options = getSelectionOptions();
		let selectedIndex = 0;
		for (let i = 0; i < options.length; i++) {
			if (options[i].value === groupSize) {
				selectedIndex = i;
				break;
			}
		}

		return options[selectedIndex];
	};

	const getGroupPrice = () => {
		let i = 0;
		const groupPriceList = getAllGroupPrices();

		for (i < 0; i < groupPriceList.length; i++) {
			if (groupPriceList[i].size === i) {
				return groupPriceList[i];
			}
		}

		return groupPriceList[0];
	};

	const handleSelectionChange = object => {
		onGroupSizeChange(object.value);
	};

	const groupPrice = getGroupPrice();

	return (
		<Container justify='between' tailwind='mb-4 w-full'>
			<ContainerItem width='1/2'>
				<Container direction='col' justify='center'>
					<ContainerItem>
						<Text size='2' weight='bold'>
							{strings.CPGNP_GROUP_SIZE}
						</Text>
					</ContainerItem>
				</Container>
			</ContainerItem>

			<ContainerItem width='1/4' tailwind='ml-3 justify-end pr-3'>
				<Container direction='col' justify='center' align='end'>
					<ContainerItem>
						<Text size='2' weight='bold'>
							{groupPrice.price}
						</Text>
					</ContainerItem>

					<Conditional if={groupPrice.cutPrice}>
						<ContainerItem>
							<Text size='2' color='grey' tailwind='line-through'>
								{groupPrice.cutPrice}
							</Text>
						</ContainerItem>
					</Conditional>
				</Container>
			</ContainerItem>

			<ContainerItem width='1/8' tailwind='ml-3'>
				<Container tailwind='w-full'>
					<Dropdown
						value={getSelectedValue()}
						options={getSelectionOptions()}
						handleChange={handleSelectionChange}
						iconSrc={chevronDown}
					/>
				</Container>
			</ContainerItem>
		</Container>
	);
};

GroupSelection.propTypes = {
	finalProfileGroups: PropTypes.object.isRequired,
	selectedSize: PropTypes.number.isRequired,
	groupSize: PropTypes.number.isRequired,
	groupSizeAndPrices: PropTypes.number.isRequired,
	maxNumber: PropTypes.number.isRequired,
	minNumber: PropTypes.object.isRequired,
	onGroupSizeChange: PropTypes.func.isRequired,
	currency: PropTypes.string.isRequired,
	originalProfileGroups: PropTypes.object,
};

export default GroupSelection;
