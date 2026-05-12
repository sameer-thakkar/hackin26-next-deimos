import React, { useMemo } from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import TermsOfUsePage from 'Containers/common/termsOfUsePage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const PAGE_TITLE = 'Prior Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/prior-terms-of-use/`;
const TERMS_OF_USE_PAGE_URL = '/terms-of-use/';

const isNoIndex = () => false;

type TPriorTermsOfUseContent = {
	lastUpdated: string;
	title: string;
	sections: any;
	introduction: string;
	linkText: string;
};

const PriorTermsOfUse = () => {
	const intl = useIntlAdapter();
	const { lastUpdated, title, sections, introduction, linkText } = useMemo(
		() =>
			intl.getMessage<TPriorTermsOfUseContent>(
				'PRIOR_TERMS_OF_USE_CONTENT',
			),
		[intl],
	);
	const lastUpdatedLabel = intl.t('LAST_UPDATED');

	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndex()}
				title={PAGE_TITLE}
				canonicalUrl={getCanonicalUrl()}
			/>
			<TermsOfUsePage
				title={title}
				lastUpdated={lastUpdated}
				lastUpdatedLabel={lastUpdatedLabel}
				sections={sections}
				introduction={introduction}
				linkText={linkText}
				linkUrl={TERMS_OF_USE_PAGE_URL}
			/>
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['PRIOR_TERMS_OF_USE_CONTENT'],
});

export default PriorTermsOfUse;
