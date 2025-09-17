import type { TBlogPostType } from 'Components/common/blogsSection/interface';

import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import { BLOG_PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const normaliseBlogSummary = (str: string) => {
	return extractInnerTextFromHTMLString(str).replace('[&helip;]', '...');
};

export const getBlogDetails = ({
	blogPageType,
	isHeading,
	city,
	post,
}: {
	blogPageType: string;
	isHeading: boolean;
	city?: string;
	post: TBlogPostType;
}) => {
	let content: string | null = '';
	const { title, summary } = post;
	const extractedSummary = normaliseBlogSummary(summary);
	const extractedTitle = extractInnerTextFromHTMLString(title);

	switch (blogPageType) {
		case BLOG_PAGE_TYPE.CITY:
			content = isHeading
				? // @ts-ignore-next-line. To be fixed by the code owner
				  strings.formatString(strings.BLOG.CITY_HEADING, city)
				: strings.BLOG.CITY_DESCRIPTION;
			break;
		case BLOG_PAGE_TYPE.BROADWAY:
			content = isHeading
				? strings.BLOG.BROADWAY_HEADING
				: strings.BLOG.BROADWAY_DESCRIPTION;
			break;
		case BLOG_PAGE_TYPE.LTD:
			content = isHeading
				? strings.BLOG.LTD_HEADING
				: strings.BLOG.LTD_DESCRIPTION;
			break;
		default:
			content = isHeading ? extractedTitle : extractedSummary;
			break;
	}

	return content;
};
