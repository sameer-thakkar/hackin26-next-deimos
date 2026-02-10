import type { TBlogPostType } from 'Components/common/blogsSection/interface';

export enum BlogCardVariant {
	SMALL = 'small',
}

export interface TStyledComponentsPropTypes {
	variant?: BlogCardVariant;
}

export interface TBlogCardPropTypes {
	post: TBlogPostType;
	blogPageType: string;
	city?: string;
	rank?: number;
	variant?: BlogCardVariant;
}
