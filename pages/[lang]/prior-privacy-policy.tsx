import type { PrivacyPolicySection } from 'Components/common/privacyPolicy';
import PrivacyPolicyComponent from 'Components/common/privacyPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const PRIVACY_POLICY_PAGE_URL = '/privacy-policy/';
const CURRENT_PAGE_TITLE = 'Prior Privacy Policy';
const CANONICAL_URL = `${getBaseUrl()}/prior-privacy-policy/`;
const LAST_UPDATED_LABEL = 'Last updated';

const PriorPrivacyPolicy = () => {
	const { lastUpdated, title, sections, linkText } =
		strings.PRIOR_PRIVACY_POLICY_CONTENT;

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
				lastUpdatedLabel={LAST_UPDATED_LABEL}
				title={title}
				sections={sections as PrivacyPolicySection[]}
				linkText={linkText}
				linkUrl={PRIVACY_POLICY_PAGE_URL}
			/>
		</>
	);
};

PriorPrivacyPolicy.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.PRIOR_PRIVACY_POLICY));
	return {};
};

export default PriorPrivacyPolicy;
