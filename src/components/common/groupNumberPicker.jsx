import React from 'react';
import PropTypes from 'prop-types';

class GroupNumberPicker extends React.PureComponent {
	static propTypes = {
		groupSizeAndPrices: PropTypes.array.isRequired,
		selectedSize: PropTypes.number,
		minNumber: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		onSelectionChange: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const { onSelectionChange } = this.props;
		const currentSelection = this.getCurrentSelection();
		onSelectionChange(currentSelection.size);
	}

	getCurrentSelection = () => {
		const {
			groupSizeAndPrices,
			selectedSize,
			minNumber,
			maxNumber,
		} = this.props;
		return (
			groupSizeAndPrices.find(
				group =>
					group.size === selectedSize &&
					group.size >= minNumber &&
					group.size <= maxNumber,
			) || groupSizeAndPrices[0]
		);
	};

	getSelectionOptions = () => {
		const {
			groupSizeAndPrices,
			selectedSize,
			onSelectionChange,
			minNumber,
			maxNumber,
		} = this.props;
		const options = groupSizeAndPrices
			.filter(group => group.size >= minNumber && group.size <= maxNumber)
			.map((group, index) => (
				<option value={group.size} key={index}>
					{group.size}
				</option>
			));
		return (
			<select
				className='custom-select'
				value={selectedSize}
				onChange={e => onSelectionChange(Number(e.target.value))}
			>
				{options}
			</select>
		);
	};

	productPageSvg = require('Static/svg/product.svg');
}

export default GroupNumberPicker;
