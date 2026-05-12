import type { TBlogPostType } from 'Components/common/blogsSection/interface';

import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';
import type { TIntlAdapter } from 'I18n/types';

import { BLOG_PAGE_TYPE } from 'Constants/constants';

const normaliseBlogSummary = (str: string) => {
	return extractInnerTextFromHTMLString(str).replace('[&helip;]', '...');
};

export const getBlogDetails = ({
	blogPageType,
	isHeading,
	city,
	post,
	intl,
}: {
	blogPageType: string;
	isHeading: boolean;
	city?: string;
	post: TBlogPostType;
	intl: TIntlAdapter;
}) => {
	let content: string | null = '';
	const { title, summary } = post;
	const extractedSummary = normaliseBlogSummary(summary);
	const extractedTitle = extractInnerTextFromHTMLString(title);

	switch (blogPageType) {
		case BLOG_PAGE_TYPE.CITY:
			content = isHeading
				? intl.formatMessage('BLOG.CITY_HEADING', city ?? '')
				: intl.t('BLOG.CITY_DESCRIPTION');
			break;
		case BLOG_PAGE_TYPE.BROADWAY:
			content = isHeading
				? intl.t('BLOG.BROADWAY_HEADING')
				: intl.t('BLOG.BROADWAY_DESCRIPTION');
			break;
		case BLOG_PAGE_TYPE.LTD:
			content = isHeading
				? intl.t('BLOG.LTD_HEADING')
				: intl.t('BLOG.LTD_DESCRIPTION');
			break;
		default:
			content = isHeading ? extractedTitle : extractedSummary;
			break;
	}

	return content;
};
