import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import productSvg from '../../../static/svg/product';

class GroupNumberPicker extends React.Component {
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

	render() {
		const currentSelection = this.getCurrentSelection();
		return (
			<div className='group-number-picker-wrapper'>
				<div className='selection-wrapper'>
					<div className='selection-left'>
						<div className='person-type'>
							<LSpan>{strings.CPGNP_GROUP_SIZE}</LSpan>
						</div>
					</div>
					<div className='selection-right'>
						{this.getSelectionOptions()}
						<EmbedSvg path={productSvg} symbolID='downArrow' />
					</div>
					<div className='total-price-wrapper'>
						<div className='total-price'>
							<span>{currentSelection.price}</span>
						</div>
						{currentSelection.cutPrice ? (
							<div className='cutprice-text'>
								<span>
									<strike>{currentSelection.cutPrice}</strike>
								</span>
							</div>
						) : null}
					</div>
				</div>
			</div>
		);
	}
}

export default GroupNumberPicker;
