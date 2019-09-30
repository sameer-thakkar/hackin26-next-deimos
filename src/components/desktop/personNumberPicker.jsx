import React from 'react';
import PersonNumberPickerBase from '../common/personNumberPicker';
import EmbedSvg from '../core/common/embedSVG';
import Conditional from '../core/common/conditional';

export default class PersonNumberPicker extends PersonNumberPickerBase {
	productPageSvg = require('Static/svg/product.svg');

	selfRef = React.createRef();

	blurWhenFocused = () => {
		const node = this.selfRef.current;
		if (node === document.activeElement) {
			node.blur();
		}
	};

	onChange = e => {
		const { onSelectionChange, personType } = this.props;
		onSelectionChange(personType, Number(e.target.value));
		this.blurWhenFocused();
	};

	getSelectionOptions = () => {
		const { minNumber: min, maxNumber: max, selectedNumber } = this.props;
		const options = Array.from(new Array(max - min + 1), (val, index) => (
			<option value={index + min} key={index}>
				{index + min}
			</option>
		));
		return (
			<select
				className='custom-select'
				value={selectedNumber}
				onChange={e => this.onChange(e)}
				ref={this.selfRef}
			>
				{options}
			</select>
		);
	};

	render() {
		const { price, cutPrice, displayName, profileText } = this.props;
		return (
			<div className='person-number-picker-wrapper'>
				<div className='selection-wrapper'>
					<div className='selection-left'>
						<div className='person-type'>
							<span>{displayName}</span>
						</div>
						<div className='profile-text'>
							<span>{profileText}</span>
						</div>
					</div>
					<div className='selection-right'>
						{this.getSelectionOptions()}
						<EmbedSvg
							path={this.productPageSvg}
							symbolID='downArrow'
						/>
					</div>
				</div>
				<div className='price-wrapper'>
					<div className='price'>
						<span>{price}</span>
					</div>
					<Conditional if={cutPrice}>
						<div className='cut-price'>
							<span>{cutPrice}</span>
						</div>
					</Conditional>
				</div>
			</div>
		);
	}
}
