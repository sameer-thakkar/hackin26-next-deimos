import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import CreditsPolicy from 'Components/common/creditsPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Headout Credits Policy';
const getCanonicalUrl = () => `${getBaseUrl()}/redits-policy`;

const CreditsPolicyPage = () => {
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ title: string; canonicalUrl: string; }' is... Remove this comment to see the full error message
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<CreditsPolicy />
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default CreditsPolicyPage;
