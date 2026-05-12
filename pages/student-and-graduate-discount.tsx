import React from 'react';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import StudentAndGraduatePageElements from 'Containers/common/studentAndGraduatePage';

import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const getTitle = () => 'Student & Graduates';

const StudentAndGraduatePage = (props: any) => (
	<StudentAndGraduatePageElements {...props} />
);

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const commonDataPromise = loadCommonData(context, store);
		const { query, req } = ctx;
		const currentUrl = getCurrentUrl(req);
		const lang = context.lang || DEFAULT_LANGUAGE;
		const asPath = context.asPath;

		await Promise.all([
			commonDataPromise,
			store.dispatch(changePage(PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT)),
		]);

		const common = getCommonProps(context);

		return {
			props: {
				...getAppCommonPageProps(common),
				lang,
				params: query,
				helmetFunctions: {
					title: getTitle(),
					canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
					metaTags: getHrefLangTags(
						`/student-and-graduate-discount/`,
					),
					currentUrl,
					isNoIndex: false,
				},
			},
		};
	},
);

export default StudentAndGraduatePage;
