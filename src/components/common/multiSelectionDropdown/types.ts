export type TProps = {
	options: {
		identifier: string | number;
		title: string;
		iconUrl?: string;
	}[];
	onSelect: (
		index: number,
		isSelected: boolean,
		identifier: string | number,
	) => void;
	onReset: () => void;
	onApply?: () => void;
	optionsStates: Array<boolean>;
	className?: string;
	isDesktop?: boolean;
	drawerAsPortal?: boolean;
	onDropdownClick?: () => void;
};
