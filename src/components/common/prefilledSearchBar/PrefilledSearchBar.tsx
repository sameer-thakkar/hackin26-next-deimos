import React from 'react';
import { useDispatch } from 'react-redux';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box, Icon, Text } from '@headout/eevee';

import { setActiveModal } from 'Actions/app';

import { PROFILE_PAGE_MODAL } from 'Constants/constants';

import { prefilledSearchBarStyles } from './styles';
import type { TPrefilledSearchBarProps } from './types';

export const PrefilledSearchBar = ({
	query,
	variant = 'block',
	onClick,
}: TPrefilledSearchBarProps) => {
	const dispatch = useDispatch();
	const setSearchPrefillQuery = useZStore(s => s.setSearchPrefillQuery);

	if (!query) return null;

	const handleClick =
		onClick ??
		(() => {
			setSearchPrefillQuery(query);
			dispatch(setActiveModal(PROFILE_PAGE_MODAL.SEARCH));
		});

	const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			handleClick();
		}
	};

	const styles = prefilledSearchBarStyles({ variant });

	return (
		<Box
			className={styles.root}
			role='button'
			tabIndex={0}
			onClick={handleClick}
			onKeyDown={onKeyDown}
			aria-label={`Edit search: ${query}`}
		>
			<Text className={styles.text}>{query}</Text>
			<Icon iconName='Edit' height={16} width={16} />
		</Box>
	);
};
