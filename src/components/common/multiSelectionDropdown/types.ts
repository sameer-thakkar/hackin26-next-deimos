export type TProps = {
	options: Array<{
		identifier: string | number;
		title: string;
	}>;
	optionsStates: boolean[];
	onSelect: (
		index: number,
		isSelected: boolean,
		identifier: string | number,
		isReset?: boolean,
	) => void;
	isDesktop: boolean;
	onReset?: () => void;
	onApply?: () => void;
	className?: string;
	drawerAsPortal?: boolean;
	onDropdownClick?: () => void;
	tempMobileSelections?: boolean[];
};
