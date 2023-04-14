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
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndex()}
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<PrivacyPolicy />
		</>
	);
};

export default PrivacyPolicyElements;
