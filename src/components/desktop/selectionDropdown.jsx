import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Conditional from 'Components/common/conditional';
import { ChevronDownSvg } from 'Assets/svg/product';
import { TickSvg } from 'Assets/svg/checkout';
import { strings } from 'Constants/strings';
import { TextBlock as Text } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const DropdownWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	margin-right: 1.2rem;
	position: relative;

	.dropdown-item {
		padding: 16px;
		display: flex;
		cursor: pointer;

		&.selection-wrapper {
			border: 0.1rem solid ${colors.GREY.E2};
			border-radius: 0.4rem;
		}

		span {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 15px;
			font-weight: 300;
			font-style: normal;
			font-feature-settings: 'SS04';
			line-height: 20px;
			letter-spacing: 0;
		}

		svg {
			height: 16px;
			max-height: 2.5em;
			align-self: center;
			flex-shrink: 0;
		}

		.current-selection {
			width: 100%;
		}

		.down-arrow {
			justify-self: end;
		}

		.tick-svg {
			justify-self: end;
			fill: ${colors.WHITE};
		}
	}

	.dropdown-options-wrapper {
		position: absolute;
		bottom: 0;
		transform: translateY(calc(100% + 0.8rem));
		width: 100%;
		background: white;
		border: 1px solid ${colors.GREY.E2};
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);
		z-index: 99;
		max-height: 220px;
		overflow: scroll;
		border-radius: 0.4rem;

		.dropdown-option {
			.option-label {
				width: 100%;
			}

			&:hover:not(.selected) {
				background: ${colors.GREY.EB};
			}
		}
	}

	&.dropdown-open {
		.selection-wrapper {
			border: 1px solid ${colors.GREY['44']};

			.down-arrow {
				transform: rotate(180deg);
			}
		}
	}

	&.error {
		.selection-wrapper {
			border: 1px solid ${colors.WARNING_RED};
		}

		.error-tooltip {
			margin-top: 8px;

			span {
				color: ${colors.WARNING_RED};
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 12px;
				font-weight: 500;
				line-height: 12px;
			}
		}
	}

	.icon {
		margin-right: 16px;
	}
`;

const SelectionDropdown = ({
	className,
	SelectedIcon,
	selectedValue,
	selectedLabel,
	options,
	onChange,
	forceValidate,
	sendPaymentOptionSelectionEvent,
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
				<Text
					color={colors.GREY_DS.G2}
					tailwind='block'
					typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
				>
					{label}
				</Text>
			</div>
			<Conditional if={selectedValue === value}>
				<TickSvg className='tick-svg' />
			</Conditional>
		</div>
	));

	return (
		<DropdownWrapper
			ref={dropdown}
			className={`${className || ''} ${isOpen ? 'dropdown-open' : ''} ${
				showError ? 'error' : ''
			}`}
		>
			<div
				className='selection-wrapper dropdown-item'
				onClick={() => {
					toggleDropdown(!isOpen);
					if (!isOpen && sendPaymentOptionSelectionEvent) {
						sendPaymentOptionSelectionEvent();
					}
				}}
			>
				<Conditional if={SelectedIcon}>
					<SelectedIcon className='icon' />
				</Conditional>
				<div className='current-selection'>
					<Text
						color={colors.GREY_DS.G2}
						tailwind='block'
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
					>
						{selectedLabel ||
							selectedValue ||
							strings.SELECT_OPTION}
					</Text>
				</div>
				<ChevronDownSvg className='down-arrow' />
			</div>
			<Conditional if={showError}>
				<div className='error-tooltip'>
					<Text
						tailwind='block'
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
					>
						{strings.PLEASE_SELECT}
					</Text>
				</div>
			</Conditional>
			<Conditional if={isOpen && dropdownOptions}>
				<div className='dropdown-options-wrapper'>
					{dropdownOptions}
				</div>
			</Conditional>
		</DropdownWrapper>
	);
};

SelectionDropdown.propTypes = {
	className: PropTypes.string,
	SelectedIcon: PropTypes.func,
	selectedValue: PropTypes.string,
	selectedLabel: PropTypes.string,
	options: PropTypes.array,
	onChange: PropTypes.func,
	prefixSvg: PropTypes.func,
	forceValidate: PropTypes.bool,
};

export default SelectionDropdown;
