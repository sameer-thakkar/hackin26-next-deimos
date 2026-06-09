import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import RaffelsPolicy from 'Components/common/raffelsPolicy';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Headout Raffels Policy';
const getCanonicalUrl = () => `${getBaseUrl()}/raffels/terms-and-conditions`;

const RaffelsPolicyPage = () => {
	return (
		<>
			<HelmetUtilities
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<RaffelsPolicy />
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['RAFFLE_TERMS'],
});

export default RaffelsPolicyPage;
