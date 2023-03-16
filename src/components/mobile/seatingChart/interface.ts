export interface ISeatingChartMobile {
	svg: string;
	className: string;
	onSvgClick: (tourId: string) => void;
	onSvgHover: (tourId: string) => void;
	selectedTourId: number;
	tourIds: Array<number>;
	seatmapData: Record<string, any>;
	dynamicallySetHeight: boolean;
	isArabianGrandPrixProduct?: boolean;
}
