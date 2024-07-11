import { MouseEventHandler, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { commonProps } from 'Components/common/langSelector/inteface';
import { LanguageList } from 'Components/common/langSelector/languageList';
import {
	DropDown,
	DropDownMenu,
	SelectorWrapper,
} from 'Components/common/langSelector/styles';

import { Chevron } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import { getGuidedTourLanguageCode } from 'Utils/bookingFlowUtils';
import { getPricing } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

export const LanguageSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	languageSelected,
	setSelectedLanguage,
	showLoading,
	toggleAutoScrollTimeEl,
}: commonProps) => {
	const dialogRef = useRef<HTMLDialogElement | null>(null);
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const [isOpen, toggleDropdown] = useState(false);

	const {
		pricing: { tours },
	} = useSelector(state => ({
		pricing: getPricing(state, id),
	}));

	const isSingleLanguage = useMemo(() => {
		return (
			new Set(
				tours
					.map((tour: any) => getGuidedTourLanguageCode(tour))
					.filter((langCode: string) => langCode),
			).size === 1
		);
	}, [tours]);

	const handleOutsideClick = (e: MouseEvent) => {
		if (dropdownRef.current?.contains(e.target as Node)) return;

		if (!dialogRef.current?.contains(e.target as Node))
			toggleDropdown(false);
	};
	const handleEscapePress = (e: KeyboardEvent) => {
		if (e.key === 'Escape') toggleDropdown(false);
	};
	const handleDropDownToggle: MouseEventHandler<HTMLDivElement> = e => {
		if (!isOpen) trackEvent({ eventName: 'Variant Filter Clicked' });
		if (!dialogRef.current?.contains(e.target as Node))
			toggleDropdown(state => !state);
	};

	useEffect(() => {
		if (isOpen) {
			document.addEventListener('click', handleOutsideClick);
			document.addEventListener('keydown', handleEscapePress);
		} else {
			document.removeEventListener('click', handleOutsideClick);
			document.removeEventListener('keydown', handleEscapePress);
		}

		return () => {
			document.removeEventListener('click', handleOutsideClick);
			document.removeEventListener('keydown', handleEscapePress);
		};
	}, [isOpen]);

	const langList = (
		<LanguageList
			selectByDefault
			id={id}
			onClosestAvailableClick={onClosestAvailableClick}
			languageSelected={languageSelected}
			clearBookingObjectOnLangChange
			showLoading={showLoading}
			isDropdownOpen={isOpen}
			onTourClick={lang => {
				if (setSelectedLanguage) setSelectedLanguage(lang);
				toggleDropdown(false);
				toggleAutoScrollTimeEl?.(true);
			}}
			onDefaultTourNotAvailable={() => {
				// note: This is done to remove the state update from the immediate call stack and delay its execution until all other state updates happen
				setTimeout(() => {
					toggleDropdown(true);
				}, 0);
			}}
		/>
	);

	if (isSingleLanguage) return langList;

	return (
		<SelectorWrapper>
			<div
				className='lang-filter-label'
				data-qa-markers='select-page-language-selection-label'
			>
				{strings.SELECT_PREFERRED_LANGUAGE}
			</div>
			<DropDown
				ref={dropdownRef}
				data-qa-markers='select-page-language-selection-dropdown'
				onClick={handleDropDownToggle}
			>
				<div className='selected-item'>
					{languageSelected
						? strings.GUIDED_TOUR_LANGUAGES[languageSelected]
						: strings.CHOOSE_LANGUAGE}
				</div>
				<Chevron orientation={isOpen ? 'up' : 'down'} />
				<DropDownMenu
					ref={dialogRef}
					open={isOpen}
					data-qa-marker='select-page-language-selection-dropdown-menu'
				>
					{langList}
				</DropDownMenu>
			</DropDown>
		</SelectorWrapper>
	);
};
