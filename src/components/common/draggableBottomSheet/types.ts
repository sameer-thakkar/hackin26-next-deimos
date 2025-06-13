export type BottomSheetProps = {
	children: React.ReactNode;
	sheetHeight?: string;
	dragLimit?: number;
	onCloseCompletion?: () => void;
	enableDrag?: boolean;
	header?: React.ReactNode;
	hidePill?: boolean;
};

export type BottomSheetHandle = {
	closeSheet: () => void;
};
