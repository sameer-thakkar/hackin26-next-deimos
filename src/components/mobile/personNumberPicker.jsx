import React from 'react';
import PropTypes from 'prop-types';

import { DownArrowSvg } from 'Assets/svg/product';

import { formatPrice } from 'Utils/gen';

import PersonNumberPickerBase from '../common/personNumberPicker';

class PersonNumberPicker extends PersonNumberPickerBase {
	static propTypes = {
		personType: PropTypes.string,
		displayName: PropTypes.string,
		profileText: PropTypes.string,
		selectedNumber: PropTypes.number,
		minNumber: PropTypes.number,
		maxNumber: PropTypes.number,
		priceNum: PropTypes.number,
		currency: PropTypes.object,
		price: PropTypes.string,
		cutPrice: PropTypes.number,
		onSelectionChange: PropTypes.func,
	};

	getSelectionOptions = () => {
		const { minNumber: min, maxNumber: max } = this.props;
		const options = Array.from(new Array(max - min + 1), (val, index) => (
			<option value={index + min} key={index}>
				{index + min}
			</option>
		));
		return (
			<select
				className='custom-select'
				value={this.props.selectedNumber}
				onChange={e =>
					this.props.onSelectionChange(
						this.props.personType,
						Number(e.target.value),
					)
				}
			>
				{options}
			</select>
		);
	};

	render() {
		const {
			displayName,
			profileText,
			selectedNumber,
			priceNum,
			currency,
			cutPrice,
		} = this.props;
		return (
			<div className='person-number-picker-wrapper'>
				<div className='selection-wrapper'>
					<div className='selection-left'>
						<div className='person-type'>
							<span>{`${displayName}`}</span>
						</div>
						<div className='profile-text'>
							<span>{profileText}</span>
						</div>
					</div>
					<div className='selection-right'>
						{this.getSelectionOptions()}
						<DownArrowSvg />
					</div>
					<div className='total-price-wrapper'>
						<div className='total-price'>
							<span>
								{formatPrice(
									selectedNumber * priceNum,
									currency,
								)}
							</span>
						</div>
						{cutPrice && selectedNumber !== 0 ? (
							<div className='cutprice-text'>
								<span>
									<strike>
										{formatPrice(
											selectedNumber * cutPrice,
											currency,
										)}
									</strike>
								</span>
							</div>
						) : null}
					</div>
				</div>
			</div>
		);
	}
}

export default PersonNumberPicker;
