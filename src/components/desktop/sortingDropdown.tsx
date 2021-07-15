/* Node Dependencies */
import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TickMarkSvg } from 'Assets/svg/tickMark';
import { SortIconSvg } from 'Assets/svg/sortIcon';

/* Constants */
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const DropdownContainer = styled.div`
	display: flex;
	position: relative;
`;
const DropdownLabelContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.2em;
	background: ${colors.WHITE};
	border: 1px solid ${colors.WHITE};
	cursor: pointer;
	&:hover,
	&.opened {
		box-shadow: 0 0 8px rgba(236, 25, 67, 0.16);
		border: 1px solid ${colors.PINK};
		border-radius: 0.4em;
	}
	.label-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.2666666667em;
	}
`;
const DropdownItemsContainer = styled.div`
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.4em;
	top: 5.4em;
	position: absolute;
	z-index: 1000;
	width: 25.4em;
	border: 1px solid ${colors.GREY['E2']};
	padding: 1.2em 0;
	right: 0;
	background: ${colors.WHITE};
`;
const DropDownItem = styled.div`
	height: 4.4em;
	background: ${colors.WHITE};
	display: flex;
	justify-content: space-between;
	padding: 0 1.6em;
	align-items: center;
	cursor: pointer;
	&:hover {
		background: ${colors.GREY['G7']};
	}
	&.selected {
		background: ${colors.WISP_PINK};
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
	const handleOutsideClick = e => {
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
		<DropdownContainer ref={sortDropdownNode}>
			<DropdownLabelContainer
				className={dropdownLabelContainerClass}
				onClick={() =>
					setIsSortDropdownOpen(
						isSortDropdownOpen => !isSortDropdownOpen,
					)
				}
			>
				<SortIconSvg />
				<LSpan
					className={'label-text sorting-dropdown'}
				>{`${strings.CPF_SORT_BY}: ${strings[selectedModeLabel]}`}</LSpan>
			</DropdownLabelContainer>
			<Conditional if={isSortDropdownOpen}>
				<DropdownItemsContainer className={'sorting-dropdown'}>
					{sortModesList.map(mode => {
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
