import { useState } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { DropdownOption } from 'Components/desktop/operatingHoursTable/dateSelectorDropdown';

import { CalendarSvg } from 'Assets/svg/calendar';
import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PopUpSlide from '../popUpSlide';

const StyledDateRangeSliderContainer = styled.div`
	padding: 2rem 2.4rem;
	display: flex;
	flex-direction: column;
	gap: 2.4rem;

	.selector-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	ul.drawer-list {
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		padding-bottom: 2rem;
		li.drawer-item {
			padding: 1.6rem 1.2rem;
			border-radius: 6px;
			border: 1px solid ${colors.GREY_DS.G6};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
			&.selected {
				color: ${colors.BRAND_COLORS.PURPS};
				background-color: ${colors.PURPS_LEVEL[10]};
				border: none;
			}
		}
	}
`;
const StyledDateSelectorButton = styled.button`
	display: flex;
	gap: 0.6rem;
	align-items: center;
	margin-top: 0.6rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	text-decoration: underline;
	svg {
		width: 14px;
		height: 14px;
	}
`;

type DateSelectorProps = {
	options: DropdownOption[];
	selectedOption: DropdownOption;
	onOptionSelect: (option: DropdownOption) => void;
};

export const DateSelectorDrawer = ({
	options,
	selectedOption,
	onOptionSelect,
}: DateSelectorProps) => {
	const [showSelector, setShowSelector] = useState(false);
	const handleOptionClick = (option: any) => {
		setShowSelector(false);
		onOptionSelect(option);
	};
	return (
		<div>
			<StyledDateSelectorButton onClick={() => setShowSelector(true)}>
				<CalendarSvg />
				{selectedOption?.label ?? strings.SELECT_OPTION}
			</StyledDateSelectorButton>
			<PopUpSlide
				visible={showSelector}
				allowTouchEvents
				fullHeight={false}
				onClose={() => setShowSelector(false)}
			>
				<StyledDateRangeSliderContainer>
					<div className='selector-header'>
						<LSpan className='block'>
							{strings.SELECT_SCHEDULE}
						</LSpan>
						<button onClick={() => setShowSelector(false)}>
							<CloseIcon className='close-icon' />
						</button>
					</div>
					<ul className='drawer-list'>
						{options.map(option => (
							<li
								key={option.value}
								className={
									'drawer-item ' +
									(selectedOption?.value === option.value
										? 'selected'
										: '')
								}
								onClick={() => handleOptionClick(option)}
							>
								{option.label}
							</li>
						))}
					</ul>
				</StyledDateRangeSliderContainer>
			</PopUpSlide>
		</div>
	);
};
