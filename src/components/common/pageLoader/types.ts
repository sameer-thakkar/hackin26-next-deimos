import type { DynamicOptionsLoadingProps } from 'next/dynamic';

export type TPageLoaderProps = {
	className?: string;
	textToDisplay?: string;
} & DynamicOptionsLoadingProps;
