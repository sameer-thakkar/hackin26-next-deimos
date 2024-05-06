export type BottomSheetProps = {
	children: React.ReactNode;
	sheetHeight?: string;
	dragLimit?: number;
	onCloseCompletion?: () => void;
	enableDrag?: boolean;
	header?: React.ReactNode;
};

export type BottomSheetHandle = {
	closeSheet: () => void;
};
