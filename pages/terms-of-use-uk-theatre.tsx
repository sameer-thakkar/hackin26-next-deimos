import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import TermsOfUseUKTheatre from 'Containers/common/termsOfUseUKTheatre';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const title = 'Headout UK Theatre Terms & Conditions';
const canonicalUrl = `${getBaseUrl()}/terms-of-use-uk-theatre/`;
const isNoIndex = true;

const TermsOfUseUKElements = () => {
	return (
		<React.Fragment>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndex}
				title={title}
				canonicalUrl={canonicalUrl}
			/>
			<TermsOfUseUKTheatre />
		</React.Fragment>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default TermsOfUseUKElements;
