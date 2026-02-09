export type TCommonProps = {
	currentPage: string;
	isMobile: boolean;
};

export type TExtendedProps<T, OmitKeys extends keyof TCommonProps = never> = T &
	Omit<TCommonProps, OmitKeys>;
