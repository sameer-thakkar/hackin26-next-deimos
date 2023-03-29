import React from 'react';

import PrivacyPolicy from 'Containers/common/privacyPolicyPage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Privacy Policy';
const getCanonicalUrl = () => `${getBaseUrl()}/privacy-policy/`;
const isNoIndex = () => false;

const PrivacyPolicyElements = () => {
	return (
		<>
			<HelmetUtilities
				isNoIndex={isNoIndex()}
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<PrivacyPolicy />
		</>
	);
};

export default PrivacyPolicyElements;
