import React from 'react';
import Select from 'react-select';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';

class DropdownFieldAnimated extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string.isRequired,
		label: PropTypes.string,
		autoComplete: PropTypes.string,
		value: PropTypes.string,
		maxLength: PropTypes.number,
		onChange: PropTypes.func,
		autoFocus: PropTypes.bool,
		onBlur: PropTypes.func,
		onFocus: PropTypes.func,
		options: PropTypes.object,
		noEmptyOption: PropTypes.bool,
		searchable: PropTypes.bool,
	};

	state = {
		selectedOption: null,
	};

	onChange = e => {
		if (this.props.onChange) {
			this.props.onChange(e.target.value);
		}
	};

	onChangeSearchableDropdown = selectedOption => {
		this.setState({ selectedOption });
		this.props.onChange(selectedOption.value);
	};

	onBlur = e => {
		const { selectedOption } = this.state;
		const { onBlur, searchable } = this.props;
		const selectedSearchableValue = selectedOption && selectedOption.value;
		if (onBlur) {
			onBlur(searchable ? selectedSearchableValue : e.target.value);
		}
	};

	onFocus = e => {
		const { selectedOption } = this.state;
		const { onFocus, searchable } = this.props;
		const selectedSearchableValue = selectedOption && selectedOption.value;
		if (onFocus) {
			onFocus(searchable ? selectedSearchableValue : e.target.value);
		}
	};

	getDesiredOptions = options =>
		options.map(option => option.set('label', option.get('value')));

	downArrowSvg = require('../../../static/svg/product.svg');

	render() {
		const { selectedOption } = this.state;
		const {
			className,
			label,
			maxLength,
			value,
			autoFocus,
			options,
			searchable,
			noEmptyOption,
		} = this.props;
		const optionsHTML = options
			.map((item, key) => (
				<option key={key} value={item.get('value')}>
					{item.get('value')}
				</option>
			))
			.toArray();
		const desiredOptions = this.getDesiredOptions(options)
			? this.getDesiredOptions(options).toJS()
			: null;
		return (
			<div className='dropdown-field-animated-wrapper'>
				{!searchable ? (
					<div className={`dropdown-field-animated ${className}`}>
						<select
							id={className}
							name={label}
							className={value ? 'filled' : ''}
							type='text'
							value={value}
							maxLength={maxLength}
							onChange={this.onChange}
							onBlur={this.onBlur}
							onFocus={this.onFocus}
							autoFocus={autoFocus}
							autoComplete='off'
							tabIndex='-1'
						>
							{!noEmptyOption ? <option /> : null}
							{optionsHTML}
						</select>
						<label htmlFor={className}>{label}</label>
						<EmbedSvg
							path={this.downArrowSvg}
							symbolID='downArrow'
						/>
					</div>
				) : (
					<div
						className={`dropdown-field-animated searchable ${className}`}
					>
						<Select
							id={className}
							name={label}
							className={'searchable-dropdown'}
							classNamePrefix={'searchable-dropdown'}
							type='text'
							placeholder={label}
							maxLength={maxLength}
							value={this.state.selectedOption}
							onChange={this.onChangeSearchableDropdown}
							onBlur={this.onBlur}
							onFocus={this.onFocus}
							autoFocus={autoFocus}
							options={desiredOptions}
						/>
						{selectedOption && (
							<label className='label-searchable-dropdown'>
								{label}
							</label>
						)}
					</div>
				)}
			</div>
		);
	}
}

export default DropdownFieldAnimated;
