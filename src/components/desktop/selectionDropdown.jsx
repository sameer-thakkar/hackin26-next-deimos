import React from 'react';
import PropTypes from 'prop-types';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ChevronDownSvg } from 'Assets/svg/product';
import { TickSvg } from 'Assets/svg/checkout';
import { strings } from 'Constants/strings';

const SelectionDropdown = ({
	className,
	SelectedIcon,
	selectedValue,
	selectedLabel,
	options,
	onChange,
	forceValidate,
}) => {
	const [isOpen, toggleDropdown] = React.useState(false);
	const dropdown = React.useRef(null);
	React.useEffect(() => {
		const handleClick = e => {
			if (!dropdown.current?.contains(e.target)) toggleDropdown(false);
		};
		window.addEventListener('mousedown', handleClick);
		return () => window.removeEventListener('mousedown', handleClick);
	}, []);
	const showError = forceValidate && !selectedValue && !isOpen;
	const dropdownOptions = options?.map(({ value, label, Icon }) => (
		<div
			className={`dropdown-option dropdown-item ${
				selectedValue === value ? 'selected' : ''
			}`}
			key={value}
			onClick={() => {
				toggleDropdown(false);
				onChange(value);
			}}
		>
			<Conditional if={Icon}>
				<Icon className='icon' />
			</Conditional>
			<div className='option-label'>
				<LSpan>{label}</LSpan>
			</div>
			<Conditional if={selectedValue === value}>
				<TickSvg className='tick-svg' />
			</Conditional>
		</div>
	));
	return (
		<div
			ref={dropdown}
			className={`selection-dropdown ${className || ''} ${
				isOpen ? 'dropdown-open' : ''
			} ${showError ? 'error' : ''}`}
		>
			<div
				className='selection-wrapper dropdown-item'
				onClick={() => toggleDropdown(!isOpen)}
			>
				<Conditional if={SelectedIcon}>
					<SelectedIcon className='icon' />
				</Conditional>
				<div className='current-selection'>
					<LSpan>
						{selectedLabel ||
							selectedValue ||
							strings.SELECT_OPTION}
					</LSpan>
				</div>
				<ChevronDownSvg className='down-arrow' />
			</div>
			<Conditional if={showError}>
				<div className='error-tooltip'>
					<LSpan>{strings.PLEASE_SELECT}</LSpan>
				</div>
			</Conditional>
			<Conditional if={isOpen && dropdownOptions}>
				<div className='dropdown-options-wrapper'>
					{dropdownOptions}
				</div>
			</Conditional>
		</div>
	);
};

SelectionDropdown.propTypes = {
	className: PropTypes.string,
	SelectedIcon: PropTypes.func,
	selectedValue: PropTypes.string.isRequired,
	selectedLabel: PropTypes.string.isRequired,
	options: PropTypes.array.isRequired,
	onChange: PropTypes.func.isRequired,
	prefixSvg: PropTypes.func,
	forceValidate: PropTypes.bool,
};

export default SelectionDropdown;
