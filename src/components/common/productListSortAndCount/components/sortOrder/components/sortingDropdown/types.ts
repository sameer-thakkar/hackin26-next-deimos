import type { RecipeVariantProps } from '@headout/pixie/css';

import type { TSortModeLabel } from 'Components/common/productListSortAndCount/components/sortOrder/types';

import type { sortingDropdownStyles } from './styles';

export type TSortingDropdownVariants = RecipeVariantProps<
	typeof sortingDropdownStyles
>;

export type TSortMode = {
	/** Display label for the sort option */
	label: TSortModeLabel;
	/** Value identifier for the sort option */
	value: string;
};

export type TSortingDropdownProps = {
	/** List of available sort options */
	sortModesList: TSortMode[];
	/** Currently selected sort mode */
	selectedMode: TSortMode;
	/** Callback when a sort option is selected */
	onModeClick: (mode: TSortMode) => void;
	/** Custom trigger label prefix  */
	triggerLabel: string;
	/** Whether the component is rendered on mobile */
	isMobile?: boolean;
} & TSortingDropdownVariants;
