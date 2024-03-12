import { Dispatch, SetStateAction } from 'react';

export type TMultiSelectionFilterProps = {
	options: Array<TMultiSelectionFilterOptionItem>;
	selectedOptions: Array<boolean>;
	setSelectedOptions: Dispatch<SetStateAction<boolean[]>>;
	onSelection?: (
		selectedOption: TMultiSelectionFilterOptionItem,
		position: TMultiSelectionFilterPosition,
		isSelected: boolean,
	) => void;
	onReset?: (
		options: TMultiSelectionFilterOptionItem[],
		selectionConfig: boolean[],
	) => void;
	showDropdown?: boolean;
	useUrlUpdates?: boolean;
	urlConfigKey?: string;
};

export type TMultiSelectionFilterOptionItem = {
	id: number | string;
	displayName: string;
	rank: number;
	icon: {
		url: string;
		alt?: string;
	};
	positions: Array<TMultiSelectionFilterPosition>;
	initialIndex: number;
};

export enum TMultiSelectionFilterPosition {
	PILL = 'Pill',
	DROPDOWN = 'Dropdown',
	DRAWER = 'Drawer',
}
