import { useEffect, useRef, useState } from 'react';

import { DropdownWrapper } from 'Components/common/DvtPicker/styles';

import { ChevronDown } from 'Assets/svg/tourListPage';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import Conditional from '../conditional';
import LSpan from '../localizedTags/localizedSpan';

export const Dropdown = ({
	placeholder,
	isError,
	errorText,
	removeError,
	children,
	closeDropdownKey,
	onOpen,
}: {
	placeholder: string;
	isError: boolean;
	errorText: string;
	removeError: () => void;
	children: React.ReactNode;
	closeDropdownKey?: any;
	onOpen?: () => void;
}) => {
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const dropdownRef = useRef(null);
	useCaptureClickOutside(dropdownRef, () => setIsDropdownOpen(false));

	const toggleDropdown = () => {
		const dropdownState = !isDropdownOpen;
		setIsDropdownOpen(dropdownState);

		if (dropdownState) {
			onOpen?.();
		}
		removeError();
	};

	useEffect(() => {
		setIsDropdownOpen(false);
	}, [closeDropdownKey]);

	return (
		<DropdownWrapper
			$open={isDropdownOpen}
			$error={isError}
			onClick={toggleDropdown}
			ref={dropdownRef}
		>
			<div className='selected'>
				<LSpan className='text'>{placeholder}</LSpan>
				<ChevronDown />
			</div>
			<Conditional if={isError}>
				<p className='error'>{errorText}</p>
			</Conditional>
			<div className='options'>
				<div className='options-wrapper'>{children}</div>
			</div>
		</DropdownWrapper>
	);
};
