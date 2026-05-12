import React, { useMemo } from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import withPageError from 'HOC/withPageError';

import TermsOfUsePage from 'Containers/common/termsOfUsePage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const getTitle = () => 'Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/terms-of-use/`;
const PRIOR_TERMS_OF_USE_PAGE_URL = '/prior-terms-of-use/';

const isNoIndex = () => false;

type TTermsOfUseContent = {
	lastUpdated: string;
	title: string;
	sections: any;
	introduction: string;
	linkText: string;
};

const TermsOfUseElements = () => {
	const intl = useIntlAdapter();
	const { lastUpdated, title, sections, introduction, linkText } = useMemo(
		() => intl.getMessage<TTermsOfUseContent>('TERMS_OF_USE_CONTENT'),
		[intl],
	);
	const lastUpdatedLabel = intl.t('LAST_UPDATED');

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
				lastUpdatedLabel={lastUpdatedLabel}
				sections={sections}
				introduction={introduction}
				linkText={linkText}
				linkUrl={PRIOR_TERMS_OF_USE_PAGE_URL}
			/>
		</React.Fragment>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['TERMS_OF_USE_CONTENT'],
});

export default withPageError(TermsOfUseElements);
