import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import withPageError from 'HOC/withPageError';

import CompanyDetailsComponent from 'Components/common/companyDetails';

import { PAGE_TYPE } from 'Constants/constants';

const CompanyDetails = () => <CompanyDetailsComponent />;

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	pageType: PAGE_TYPE.COMPANY_DETAILS,
});

export default withPageError(CompanyDetails);
