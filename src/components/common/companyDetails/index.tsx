import React from 'react';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import CompanyDetailsContent from './CompanyDetailsContent';

export const title = 'Company details';
export const canonicalUrl = `${getBaseUrl()}/company details/`;
export const isIndexed = true;

export const CompanyDetails = () => {
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={!isIndexed}
				title={title}
				canonicalUrl={canonicalUrl}
			/>
			<CompanyDetailsContent />
			<CompanyDetailsContent region='UK' />
			<CompanyDetailsContent region='EU' />
			<CompanyDetailsContent region='AUS' />
		</>
	);
};

export default CompanyDetails;
