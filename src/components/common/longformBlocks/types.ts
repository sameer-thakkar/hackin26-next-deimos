export type TBlockType =
	| 'accordion'
	| 'tab-wrapper'
	| 'richtext-block'
	| 'card'
	| 'carousel-section'
	| 'grid-section';

export type TCommonProps = {
	currentPage: string;
	isMobile: boolean;
	variant?: Record<'consumer', TBlockType>;
};

export type TExtendedProps<T, OmitKeys extends keyof TCommonProps = never> = T &
	Omit<TCommonProps, OmitKeys>;
