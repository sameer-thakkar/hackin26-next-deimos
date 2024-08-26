import { useCallback } from 'react';

import { useBackButtonSwipeSheet } from 'Hooks/useBackAddressableSheet';

export const useToggleState = (
	initialState: boolean = false,
	name: string,
	onOpen?: () => void,
	onClose?: () => void,
) => {
	const { isOpen, setIsOpen } = useBackButtonSwipeSheet(initialState, name);

	const openState = useCallback(() => {
		setIsOpen(true);
		if (onOpen) onOpen();
	}, [onOpen, setIsOpen]);

	const closeState = useCallback(() => {
		setIsOpen(false);
		if (onClose) onClose();
	}, [onClose, setIsOpen]);

	return [isOpen, openState, closeState] as const;
};
