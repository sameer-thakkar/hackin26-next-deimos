export type TProps = {
	options: {
		identifier: string | number;
		title: string;
		iconUrl?: string;
	}[];
	onSelect: (index: number, isSelected: boolean) => void;
	onReset: () => void;
	optionsStates: Array<boolean>;
	className?: string;
	isDesktop?: boolean;
};
