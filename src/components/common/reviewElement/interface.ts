import type { TReview } from 'ReduxTypes/review';

export type TProps = TReview & {
	experimentVariant?: string;
	reviewerImageUrl?: string | null;
	compactHeader?: boolean;
	/**
	 * If this is absent, story mode will always open on click.
	 * @param index index of the selected image per review
	 * @returns a boolean, if truthy opens in story mode
	 */
	onImageClick?: (index: number) => boolean;
} & TExpandedProp;

export type TExpandedProp = {
	isExpanded?: boolean;
	currentLanguage?: string;
};
