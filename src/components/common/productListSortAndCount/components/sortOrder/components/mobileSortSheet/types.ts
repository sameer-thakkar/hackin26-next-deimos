import type { TSortMode } from '../../types';

export type TMobileSortSheetProps = {
	/** Whether the sheet is open */
	open: boolean;
	/** Callback to set open state */
	setOpen: (open: boolean) => void;
	/** List of available sort modes */
	sortModesList: TSortMode[];
	/** Currently selected sort mode */
	selectedMode: TSortMode;
	/** Callback when a sort mode is clicked */
	onModeClick: (mode: TSortMode) => void;
	/** Title for the sheet header */
	title?: string;
	/** Trigger label for the button */
	triggerLabel?: string;
};
