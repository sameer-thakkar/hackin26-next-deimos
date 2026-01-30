import withPageError from 'HOC/withPageError';

import CompanyDetailsComponent from 'Components/common/companyDetails';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const CompanyDetails = () => <CompanyDetailsComponent />;

CompanyDetails.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.COMPANY_DETAILS));
	return {
		pageType: PAGE_TYPE.COMPANY_DETAILS,
	};
};

export default withPageError(CompanyDetails);
