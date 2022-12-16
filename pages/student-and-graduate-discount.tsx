/* Node Dependencies */
import React from 'react';

/* Utilities */
import { PAGE_TYPE } from 'Constants/constants';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

/* Redux Store */
import { changePage } from 'Actions/page';

/* Components/Containers */
import StudentAndGraduatePageElements from 'Containers/common/studentAndGraduatePage';

const getTitle = () => 'Student & Graduates';

const StudentAndGraduatePage = props => (
	<StudentAndGraduatePageElements {...props} />
);

StudentAndGraduatePage.getInitialProps = async ({
	store,
	query,
	asPath,
	req,
}) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { lang } = query;

	await store.dispatch(changePage(PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT));
	return {
		lang,
		params: query,
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaTags: getHrefLangTags(`/student-and-graduate-discount/`),
			currentUrl,
			isNoIndex: false,
		},
	};
};

export default StudentAndGraduatePage;
