import React from 'react';

import TermsOfUsePage from 'Containers/common/termsOfUsePage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const PAGE_TITLE = 'Prior Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/prior-terms-of-use/`;
const TERMS_OF_USE_PAGE_URL = '/terms-of-use/';
const LAST_UPDATED_LABEL = 'Last updated';

const PriorTermsOfUse = () => {
	const { lastUpdated, title, sections, introduction, linkText } =
		strings.PRIOR_TERMS_OF_USE_CONTENT;
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={false}
				title={PAGE_TITLE}
				canonicalUrl={getCanonicalUrl()}
			/>
			<TermsOfUsePage
				title={title}
				lastUpdated={lastUpdated}
				lastUpdatedLabel={LAST_UPDATED_LABEL}
				sections={sections}
				introduction={introduction}
				linkText={linkText}
				linkUrl={TERMS_OF_USE_PAGE_URL}
			/>
		</>
	);
};

PriorTermsOfUse.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.PRIOR_TERMS_OF_USE));
	return {};
};

export default PriorTermsOfUse;
