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
	optionsStates: Array<boolean>;
	className?: string;
	isDesktop?: boolean;
};
