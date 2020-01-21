import React from 'react';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	TextBlock as Text,
	DropDown,
} from '@headout/aer';
import Conditional from 'Components/core/common/conditional';
import chevronDown from '../../../static/svg/desktop/chevronDown';
import PropTypes from 'prop-types';
export default class GroupNumberPicker extends React.Component {
	static propTypes = {
		finalProfileGroups: PropTypes.object.isRequired,
		selectedSize: PropTypes.number.isRequired,
		groupSize: PropTypes.number.isRequired,
		groupSizeAndPrices: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		minNumber: PropTypes.object.isRequired,
		onGroupSizeChange: PropTypes.func.isRequired,
	};
	getSelectionOptions = () => {
		const { groupSizeAndPrices, minNumber, maxNumber } = this.props;
		const options = groupSizeAndPrices
			.filter(group => group.size >= minNumber && group.size <= maxNumber)
			.map(group => ({ label: group.size, value: group.size }));

		return options;
	};

	getSelectedValue = () => {
		const options = this.getSelectionOptions();
		let selectedIndex = 0;
		for (let i = 0; i < options.length; i++) {
			if (options[i].value === this.props.selectedSize) {
				selectedIndex = i;
				break;
			}
		}
		return options[selectedIndex];
	};

	getGroupPrice = () => {
		const { groupSizeAndPrices } = this.props;
		let i = 0;
		for (i < 0; i < groupSizeAndPrices.length; i++) {
			if (groupSizeAndPrices[i].size === i) {
				return groupSizeAndPrices[i];
			}
		}
		return groupSizeAndPrices[0];
	};

	handleSelectionChange = object => {
		this.props.onGroupSizeChange(object.value);
	};

	render() {
		const groupPrice = this.getGroupPrice();

		return (
			<Container justify='between' tailwind='mb-4 w-full'>
				<ContainerItem width='1/2'>
					<Container direction='col'>
						<ContainerItem>
							<Text size='2' weight='bold'>
								{strings.CPGNP_GROUP_SIZE}
							</Text>
						</ContainerItem>
					</Container>
				</ContainerItem>

				<ContainerItem width='1/8' tailwind='ml-1 justify-end'>
					<Container direction='col'>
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

				<ContainerItem width='1/8' tailwind='ml-1'>
					<Container tailwind='w-full'>
						<DropDown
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
