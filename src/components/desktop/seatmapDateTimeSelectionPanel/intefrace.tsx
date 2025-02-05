import type { ICurrency } from 'Constants/currency';

export type seatMapSelectionPanelProps = {
	id?: string;
	showUndo: boolean;
	hasPromotionBanner?: boolean;
	undoSeatClear: () => void;
	currency: ICurrency;
};
