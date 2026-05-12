import { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import type { DropdownOption } from 'Components/desktop/operatingHoursTable/dateSelectorDropdown';

import { CalendarSvg } from 'Assets/svg/calendar';
import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PopUpSlide from '../popUpSlide';

const StyledDateRangeSliderContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
	max-height: 85dvh;

	.selector-header {
		padding: 1.25rem 1.5rem 0;
		display: flex;
		justify-content: space-between;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	ul.drawer-list {
		padding: 0 1.5rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-bottom: 1.25rem;
		max-height: 100%;
		overflow: auto;
		li.drawer-item {
			padding: 1rem 0.75rem;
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
	gap: 0.375rem;
	align-items: center;
	margin-top: 0.375rem;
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
	const intl = useIntlAdapter();
	const [showSelector, setShowSelector] = useState(false);
	const handleOptionClick = (option: any) => {
		setShowSelector(false);
		onOptionSelect(option);
	};
	return (
		<div>
			<StyledDateSelectorButton onClick={() => setShowSelector(true)}>
				<CalendarSvg />
				{selectedOption?.label ?? intl.t('SELECT_OPTION')}
			</StyledDateSelectorButton>
			<PopUpSlide
				visible={showSelector}
				allowTouchEvents
				onClose={() => setShowSelector(false)}
				zIndex={100001}
				isSelectorModal
				fullHeight={false}
			>
				<StyledDateRangeSliderContainer>
					<div className='selector-header'>
						<LSpan className='block'>
							{intl.t('SELECT_SCHEDULE')}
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
