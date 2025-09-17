import React from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { SortIconSvg } from 'Assets/svg/sortIcon';
import { TickMarkSvg } from 'Assets/svg/tickMark';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const DropdownContainer = styled.div`
	display: flex;
	position: relative;
`;

const DropdownLabelContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid ${colors.WHITE};
	height: 2.5rem;
	padding: 0.75rem 0.5rem;
	cursor: pointer;
	border-radius: 0.25rem;

	&:hover,
	&.opened {
		background: ${colors.GREY_DS.G8};
		border: 1px solid ${colors.GREY_DS.G8};
	}

	.label-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-left: 0.25rem;
	}
`;

const DropdownItemsContainer = styled.div`
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.25rem;
	top: 3.125rem;
	position: absolute;
	z-index: 1000;
	width: 15.875rem;
	border: 1px solid ${colors.GREY['E2']};
	padding: 0.75rem 0;
	right: 0;
	background: ${colors.WHITE};
`;

const DropDownItem = styled.div`
	height: 2.75rem;
	background: ${colors.WHITE};
	display: flex;
	justify-content: space-between;
	padding: 0 1rem;
	align-items: center;
	cursor: pointer;

	&:hover {
		background: ${colors.GREY_DS.G7};
	}

	&.selected {
		background: ${colors.GREY_DS.G7};
	}

	.item-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

interface Props {
	isSortDropdownOpen: boolean;
	setIsSortDropdownOpen: any;
	sortModesList: any;
	selectedMode: any;
	onModeClick: any;
}

const SortingDropdown = (props: Props) => {
	const {
		isSortDropdownOpen,
		sortModesList,
		selectedMode,
		onModeClick,
		setIsSortDropdownOpen,
	} = props;
	const dropdownLabelContainerClass = classNames({
		opened: isSortDropdownOpen,
		'sorting-dropdown': true,
	});
	const sortDropdownNode = React.useRef();
	const { label: selectedModeLabel } = selectedMode;
	const handleOutsideClick = (e: any) => {
		const className = e.target.className;
		if (
			className &&
			typeof className === 'string' &&
			!className.includes('sorting-dropdown')
		)
			setIsSortDropdownOpen(false);
	};
	React.useEffect(() => {
		document.addEventListener('click', handleOutsideClick, true);
		return () => {
			document.removeEventListener('click', handleOutsideClick, true);
		};
	}, [handleOutsideClick]);
	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<DropdownContainer ref={sortDropdownNode}>
			<DropdownLabelContainer
				className={dropdownLabelContainerClass}
				onClick={() =>
					setIsSortDropdownOpen(
						(isSortDropdownOpen: any) => !isSortDropdownOpen,
					)
				}
			>
				<SortIconSvg />
				<LSpan
					className={'label-text sorting-dropdown'}
					// @ts-ignore-next-line. To be fixed by the code owner
				>{`${strings.CPF_SORT_BY}: ${strings[selectedModeLabel]}`}</LSpan>
			</DropdownLabelContainer>

			<Conditional if={isSortDropdownOpen}>
				<DropdownItemsContainer className={'sorting-dropdown'}>
					{sortModesList.map((mode: any) => {
						const { label } = mode;
						const dropdownItemClass = classNames({
							selected: selectedMode === mode,
							'sorting-dropdown': true,
						});
						return (
							<DropDownItem
								onClick={() => onModeClick(mode)}
								className={dropdownItemClass}
								key={label}
							>
								<LSpan className={'item-text sorting-dropdown'}>
									{/* @ts-ignore-next-line. To be fixed by the code owner */}
									{strings[label]}
								</LSpan>

								<Conditional if={selectedMode === mode}>
									<TickMarkSvg
										className={'sorting-dropdown'}
									/>
								</Conditional>
							</DropDownItem>
						);
					})}
				</DropdownItemsContainer>
			</Conditional>
		</DropdownContainer>
	);
};

export default SortingDropdown;
