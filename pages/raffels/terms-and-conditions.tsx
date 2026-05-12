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
				// @ts-expect-error TS(2322): Type '{ title: string; canonicalUrl: string; }' is... Remove this comment to see the full error message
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
