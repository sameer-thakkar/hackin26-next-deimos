import React from 'react';
import PropTypes from 'prop-types';
import Gen from 'Utils/gen';
import PersonNumberPickerBase from 'Components/common/personNumberPicker';
import EmbedSvg from 'Components/core/common/embedSVG';

class PersonNumberPicker extends PersonNumberPickerBase {
	static propTypes = {
		personType: PropTypes.string.isRequired,
		displayName: PropTypes.string.isRequired,
		profileText: PropTypes.string.isRequired,
		selectedNumber: PropTypes.number.isRequired,
		minNumber: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		priceNum: PropTypes.number.isRequired,
		currency: PropTypes.object.isRequired,
		price: PropTypes.string.isRequired,
		cutPrice: PropTypes.number,
		onSelectionChange: PropTypes.func.isRequired,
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

	productSvg = require('../../../static/svg/product.svg');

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
						<EmbedSvg path={this.productSvg} symbolID='downArrow' />
					</div>
					<div className='total-price-wrapper'>
						<div className='total-price'>
							<span>
								{Gen.formatPrice(
									selectedNumber * priceNum,
									currency,
								)}
							</span>
						</div>
						{cutPrice && selectedNumber !== 0 ? (
							<div className='cutprice-text'>
								<span>
									<strike>
										{Gen.formatPrice(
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
