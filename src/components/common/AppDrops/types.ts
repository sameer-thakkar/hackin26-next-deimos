export type TDiscountTagProps = {
	isMobile?: boolean;
	variant?: 'default' | 'exitIntent' | 'dialog';
};

export type TStepsProps = {
	variant?: 'default' | 'exitIntent' | 'dialog';
	showHighlightedTextLine?: boolean;
};

export type TExitIntentBottomSheetContentProps = {
	onClose?: () => void;
};

export type TExitIntentDialogContentProps = {
	onClose?: () => void;
	isVisible?: boolean;
};

export type TDropExitIntentProps = {
	cityCode: string;
	paramLang?: string;
};
