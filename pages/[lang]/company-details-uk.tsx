import React from 'react';

import CompanyDetailsContent from 'Components/common/companyDetails/CompanyDetailsContent';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

export const title = 'Company details EU and UK';
export const canonicalUrl = `${getBaseUrl()}/company details/`;
export const isIndexed = false;

const CompanyDetailsUK = () => (
	<>
		<HelmetUtilities
			// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
			isNoIndex={!isIndexed}
			title={title}
			canonicalUrl={canonicalUrl}
		/>
		<CompanyDetailsContent region='UK' />
		<CompanyDetailsContent region='EU' />
	</>
);

CompanyDetailsUK.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.COMPANY_DETAILS));
	return {
		pageType: PAGE_TYPE.COMPANY_DETAILS,
	};
};

export default CompanyDetailsUK;
