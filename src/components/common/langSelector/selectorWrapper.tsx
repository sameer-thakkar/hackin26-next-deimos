import { MouseEventHandler, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { commonProps } from 'Components/common/langSelector/inteface';
import { LanguageList } from 'Components/common/langSelector/languageList';
import {
	DropDown,
	DropDownMenu,
	SelectorWrapper,
} from 'Components/common/langSelector/styles';

import { Chevron } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import { getGuidedTourLanguageCodes } from 'Utils/bookingFlowUtils';
import { getPricing } from 'Utils/stateUtils';

import { setBookingGuideLanguage } from 'Actions/booking';

import { strings } from 'Constants/strings';

export const LanguageSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	languageSelected,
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

	const dispatch = useDispatch();

	const isSingleLanguage = useMemo(() => {
		let langSet = new Set();

		tours.forEach((tour: any) => {
			const languageList = getGuidedTourLanguageCodes(tour);
			languageList.forEach((lang: string) => {
				langSet.add(lang);
			});
		});

		return langSet.size === 1;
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
				dispatch(
					setBookingGuideLanguage({
						id,
						guideLanguage: lang as string,
					}),
				);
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
