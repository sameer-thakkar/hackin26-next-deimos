import type { TBlogPostType } from 'Components/common/blogsSection/interface';

export type TProps = {
	slices: Object[];
	lfcSuffixOverride?: string | null;
	cityDisplayName: string;
	wrapInFAQSchema?: boolean;
	cityCode: string;
	paramLang: string;
	nearByCityCodes: string[];
	blogPosts: Array<TBlogPostType>;
	showM3CityPage: boolean;
};
