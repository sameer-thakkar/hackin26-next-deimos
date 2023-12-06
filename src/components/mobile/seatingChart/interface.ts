export interface ISeatingChartMobile {
	svg: string;
	className: string;
	onSvgClick: (tourId: string) => void;
	selectedTourId: number;
	tourIds: Array<number>;
	seatmapData: Record<string, any>;
}
