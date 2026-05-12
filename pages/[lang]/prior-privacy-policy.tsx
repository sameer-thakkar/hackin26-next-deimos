import { useMemo } from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import type { PrivacyPolicySection } from 'Components/common/privacyPolicy';
import PrivacyPolicyComponent from 'Components/common/privacyPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const PRIVACY_POLICY_PAGE_URL = '/privacy-policy/';
const CURRENT_PAGE_TITLE = 'Prior Privacy Policy';
const CANONICAL_URL = `${getBaseUrl()}/prior-privacy-policy/`;

type TPriorPrivacyPolicyContent = {
	lastUpdated: string;
	title: string;
	sections: PrivacyPolicySection[];
	linkText: string;
};

const PriorPrivacyPolicy = () => {
	const intl = useIntlAdapter();
	const { lastUpdated, title, sections, linkText } = useMemo(
		() =>
			intl.getMessage<TPriorPrivacyPolicyContent>(
				'PRIOR_PRIVACY_POLICY_CONTENT',
			),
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
				linkUrl={PRIVACY_POLICY_PAGE_URL}
			/>
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['PRIOR_PRIVACY_POLICY_CONTENT'],
});

export default PriorPrivacyPolicy;
