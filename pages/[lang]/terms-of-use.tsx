import React from 'react';

import withPageError from 'HOC/withPageError';

import TermsOfUsePage from 'Containers/common/termsOfUsePage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const getTitle = () => 'Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/terms-of-use/`;
const PRIOR_TERMS_OF_USE_PAGE_URL = '/prior-terms-of-use/';

const isNoIndex = () => false;
const TermsOfUseElements = () => {
	const { lastUpdated, title, sections, introduction, linkText } =
		strings.TERMS_OF_USE_CONTENT;
	return (
		<React.Fragment>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndex()}
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<TermsOfUsePage
				title={title}
				lastUpdated={lastUpdated}
				lastUpdatedLabel={strings.LAST_UPDATED}
				sections={sections}
				introduction={introduction}
				linkText={linkText}
				linkUrl={PRIOR_TERMS_OF_USE_PAGE_URL}
			/>
		</React.Fragment>
	);
};

TermsOfUseElements.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.TERMS_OF_USE));
	return {};
};

export default withPageError(TermsOfUseElements);
