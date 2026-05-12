import { useMemo } from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import withPageError from 'HOC/withPageError';

import type { PrivacyPolicySection } from 'Components/common/privacyPolicy';
import PrivacyPolicyComponent from 'Components/common/privacyPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { PAGE_TYPE } from 'Constants/constants';

const PRIOR_PRIVACY_POLICY_PAGE_URL = '/prior-privacy-policy/';
const CURRENT_PAGE_TITLE = 'Privacy Policy';
const CANONICAL_URL = `${getBaseUrl()}/privacy-policy/`;

type TPrivacyPolicyContent = {
	lastUpdated: string;
	title: string;
	sections: PrivacyPolicySection[];
	linkText: string;
};

const PrivacyPolicy = () => {
	const intl = useIntlAdapter();
	const { lastUpdated, title, sections, linkText } = useMemo(
		() => intl.getMessage<TPrivacyPolicyContent>('PRIVACY_POLICY_CONTENT'),
		[intl],
	);
	const lastUpdatedLabel = intl.t('LAST_UPDATED');

	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={false}
				title={CURRENT_PAGE_TITLE}
				canonicalUrl={CANONICAL_URL}
			/>
			<PrivacyPolicyComponent
				lastUpdated={lastUpdated}
				lastUpdatedLabel={lastUpdatedLabel}
				title={title}
				sections={sections}
				linkText={linkText}
				linkUrl={PRIOR_PRIVACY_POLICY_PAGE_URL}
			/>
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	pageType: PAGE_TYPE.PRIVACY_POLICY,
	includeOptionalNamespaces: ['PRIVACY_POLICY_CONTENT'],
});

export default withPageError(PrivacyPolicy);
