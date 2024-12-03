import type { TBlogPostType } from 'Components/common/blogsSection/interface';

export type BlogGuideCardProps = {
	post: TBlogPostType;
	blogPageType: string;
	city?: string;
	rank?: number;
	variant?: 'light' | 'dark';
};
