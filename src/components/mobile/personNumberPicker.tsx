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
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		const options = Array.from(new Array(max - min + 1), (val, index) => (
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			<option value={index + min} key={index}>
{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
				{index + min}
			</option>
		));
		return (
			<select
				className='custom-select'
				value={this.props.selectedNumber}
				onChange={e =>
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
// @ts-expect-error TS(2339): Property 'priceNum' does not exist on type 'Readon... Remove this comment to see the full error message
			priceNum,
// @ts-expect-error TS(2339): Property 'currency' does not exist on type 'Readon... Remove this comment to see the full error message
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
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
									selectedNumber * priceNum,
									currency,
								)}
							</span>
						</div>
						{cutPrice && selectedNumber !== 0 ? (
							<div className='cutprice-text'>
								<span>
{/* @ts-expect-error TS(2339): Property 'strike' does not exist on type 'JSX.Intr... Remove this comment to see the full error message */}
									<strike>
										{formatPrice(
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
											selectedNumber * cutPrice,
											currency,
										)}
{/* @ts-expect-error TS(2339): Property 'strike' does not exist on type 'JSX.Intr... Remove this comment to see the full error message */}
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
