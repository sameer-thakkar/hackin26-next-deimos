import withPageError from 'HOC/withPageError';

import type { PrivacyPolicySection } from 'Components/common/privacyPolicy';
import PrivacyPolicyComponent from 'Components/common/privacyPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const PRIOR_PRIVACY_POLICY_PAGE_URL = '/prior-privacy-policy/';
const CURRENT_PAGE_TITLE = 'Privacy Policy';
const CANONICAL_URL = `${getBaseUrl()}/privacy-policy/`;

const PrivacyPolicy = () => {
	const { lastUpdated, title, sections, linkText } =
		strings.PRIVACY_POLICY_CONTENT;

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
				lastUpdatedLabel={strings.LAST_UPDATED}
				title={title}
				sections={sections as PrivacyPolicySection[]}
				linkText={linkText}
				linkUrl={PRIOR_PRIVACY_POLICY_PAGE_URL}
			/>
		</>
	);
};

PrivacyPolicy.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.PRIVACY_POLICY));
	return {
		pageType: PAGE_TYPE.PRIVACY_POLICY,
	};
};

export default withPageError(PrivacyPolicy);
