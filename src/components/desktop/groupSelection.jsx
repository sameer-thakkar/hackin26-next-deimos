import React from 'react';
import { formatPrice } from 'Utils/gen';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	Dropdown,
	TextBlock as Text,
} from '@headout/aer';
import Conditional from '../common/conditional';
import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import PropTypes from 'prop-types';

export default class GroupSelection extends React.Component {
	static propTypes = {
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

	getOriginalPriceMap() {
		let priceMap = new Map();
		this.props.originalProfileGroups.map(
			({ people, price }) => (priceMap = priceMap.set(people, price)),
		);
		return priceMap;
	}

	getAllGroupPrices = () => {
		const { finalProfileGroups, currency } = this.props;
		const originalPriceMap = this.getOriginalPriceMap();
		const groupSizeAndPrices = finalProfileGroups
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

		return groupSizeAndPrices;
	};

	getSelectionOptions = () => {
		const { minNumber, maxNumber } = this.props;
		const options = this.getAllGroupPrices()
			.filter(group => group.size >= minNumber && group.size <= maxNumber)
			.map(group => ({ label: group.size, value: group.size }));

		if (maxNumber < 10) {
			for (let i = maxNumber + 1; i <= 10; i++) {
				options.push({ value: i, label: i, isDisabled: true });
			}
		}

		return options;
	};

	getSelectedValue = () => {
		const options = this.getSelectionOptions();
		const { groupSize } = this.props;
		let selectedIndex = 0;
		for (let i = 0; i < options.length; i++) {
			if (options[i].value === groupSize) {
				selectedIndex = i;
				break;
			}
		}
		return options[selectedIndex];
	};

	getGroupPrice = () => {
		let i = 0;
		const groupPriceList = this.getAllGroupPrices();
		for (i < 0; i < groupPriceList.length; i++) {
			if (groupPriceList[i].size === i) {
				return groupPriceList[i];
			}
		}
		return groupPriceList[0];
	};

	handleSelectionChange = object => {
		this.props.onGroupSizeChange(object.value);
	};

	render() {
		const groupPrice = this.getGroupPrice();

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
								<Text
									size='2'
									color='grey'
									tailwind='line-through'
								>
									{groupPrice.cutPrice}
								</Text>
							</ContainerItem>
						</Conditional>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/8' tailwind='ml-3'>
					<Container tailwind='w-full'>
						<Dropdown
							value={this.getSelectedValue()}
							options={this.getSelectionOptions()}
							handleChange={this.handleSelectionChange}
							iconSrc={chevronDown}
						/>
					</Container>
				</ContainerItem>
			</Container>
		);
	}
}
