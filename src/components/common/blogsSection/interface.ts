export interface TBlogPostType {
	title: string;
	summary: string;
	imageUrl: string;
	type: string;
	url: string;
}

export interface TBlogsSectionProps {
	pageType: string;
	posts: Array<TBlogPostType>;
	collectionId?: number;
	city?: string;
	tofuVariant?: boolean;
	onScrollIntoView?: (ref: any) => void;
}
