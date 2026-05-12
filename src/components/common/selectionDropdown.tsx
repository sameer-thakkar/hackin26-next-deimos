import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';

import Conditional from 'Components/common/conditional';

import { TickSvg } from 'Assets/svg/checkout';
import { ChevronDownSvg } from 'Assets/svg/product';

import { formatErrorMessage } from 'Utils/validationUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const DropdownWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	position: relative;

	.dropdown-item {
		padding: 16px;
		display: flex;
		cursor: pointer;

		&.selection-wrapper {
			border: 0.0625rem solid ${colors.GREY.E2};
			border-radius: 0.25rem;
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
			max-height: 1.5625rem;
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
		transform: translateY(calc(100% + 0.5rem));
		width: 100%;
		background: white;
		border: 1px solid ${colors.GREY.E2};
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);
		z-index: 99;
		max-height: 220px;
		overflow: scroll;
		border-radius: 0.25rem;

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
			border: 1px solid ${colors.WARNING_RED_1};
		}

		.error-tooltip {
			margin-top: 8px;
		}
	}

	.icon {
		margin-right: 16px;
	}
`;

type Props = {
	className?: string;
	SelectedIcon?: (...args: any[]) => any;
	selectedValue?: string;
	selectedLabel?: string;
	options?: any[];
	onChange?: (...args: any[]) => any;
	prefixSvg?: (...args: any[]) => any;
	forceValidate?: boolean;
	onDropdownOpen?: any;
};

const SelectionDropdown = ({
	className,
	SelectedIcon,
	selectedValue,
	selectedLabel,
	options,
	onChange,
	forceValidate,
	onDropdownOpen,
}: Props) => {
	const intl = useIntlAdapter();
	const [isOpen, toggleDropdown] = React.useState(false);
	const dropdown = React.useRef(null);
	React.useEffect(() => {
		const handleClick = (e: any) => {
			if (!(dropdown.current as any)?.contains(e.target))
				toggleDropdown(false);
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
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
				showError ? 'error input-error' : ''
			}`}
			aria-expanded={isOpen}
			aria-labelledby={`dropdown-label-${selectedLabel}`}
			aria-describedby={`dropdown-description-${selectedLabel}`}
		>
			<div
				className='selection-wrapper dropdown-item'
				onClick={() => {
					toggleDropdown(!isOpen);
					if (!isOpen && onDropdownOpen) {
						onDropdownOpen();
					}
				}}
				aria-describedby='error-selection-dropdown'
				aria-labelledby='label-selection-dropdown'
			>
				<Conditional if={SelectedIcon}>
					{/* @ts-expect-error TS(2604): JSX element type 'SelectedIcon' does not have any ... Remove this comment to see the full error message */}
					<SelectedIcon className='icon' />
				</Conditional>
				<div className='current-selection'>
					<Text
						color={colors.GREY_DS.G2}
						tailwind='block'
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						data-qa-marker='current-selection'
					>
						{selectedLabel ||
							selectedValue ||
							intl.t('SELECT_OPTION')}
					</Text>
				</div>
				<ChevronDownSvg className='down-arrow' />
			</div>

			<Conditional if={showError}>
				<div className='error-tooltip'>
					<Text
						as='span'
						id='error-selection-dropdown'
						tailwind='block'
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						color={colors.WARNING_RED_1}
					>
						{formatErrorMessage(intl, intl.t('PLEASE_SELECT'))}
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

export default SelectionDropdown;
