export interface ISvgMapDisplay {
	svg: string;
	className?: string;
	onSvgClick: (tourId: number) => void;
	onSvgHover: (tourId: number) => void;
	selectedTourId: number;
	tourIds: Array<number>;
	hoveredItemData: Record<string, any>;
}
