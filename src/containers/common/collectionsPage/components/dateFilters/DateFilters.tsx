import React from 'react';

import { Box } from '@headout/eevee';
import { Pill } from '@headout/espeon/components/common/Pill';

import SkeletonLoader from 'Components/common/skeletonLoader';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TDateFiltersProps } from './types';

export const DateFilters = ({
	selectedFilter,
	availableFilters,
	isLoading = false,
	onFilterChange,
}: TDateFiltersProps) => {
	const intl = useIntlAdapter();
	const dateFilterOptions = [
		{
			text: intl.t('ALL_DATES'),
			value: 'all' as const,
			showIcon: true,
			icon: 'CALENDAR',
		},
		{
			text: intl.t('TODAY'),
			value: 'today' as const,
			showIcon: false,
		},
		{
			text: intl.t('TOMORROW'),
			value: 'tomorrow' as const,
			showIcon: false,
		},
	];

	// Show skeleton loader while loading and no filters available
	if (isLoading && availableFilters.length === 0) {
		return (
			<SkeletonLoader height='34px' width='240px' borderRadius='1000px' />
		);
	}

	// Only show filters that are available
	const visibleFilters = dateFilterOptions.filter(option =>
		availableFilters.includes(option.value),
	);

	// Don't render anything if no filters are available
	if (visibleFilters.length === 0) {
		return null;
	}

	return (
		<Box display='flex' flexDirection='row' gap={'space.8'}>
			{visibleFilters.map(filter => {
				const { text, value, showIcon, icon } = filter;
				return (
					<Pill
						key={value}
						text={text}
						isActive={selectedFilter === value}
						icon={icon ?? ''}
						showIcon={showIcon ?? false}
						handleClick={() =>
							selectedFilter !== value && onFilterChange(value)
						}
					/>
				);
			})}
		</Box>
	);
};
