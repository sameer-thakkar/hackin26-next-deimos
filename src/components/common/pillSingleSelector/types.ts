export type TProps = {
	text: string;
	icon?: {
		url: string;
		height?: number;
		width?: number;
	};
	isSelected?: boolean;
	onSelect: (...params: any) => void;
	onDeselect: (...params: any) => void;
	className?: string;
	dataSelector?: string;
	id: string;
};
