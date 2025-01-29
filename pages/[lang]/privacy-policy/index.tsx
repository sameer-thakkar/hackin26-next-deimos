import PrivacyPolicyComponent from 'Components/common/privacyPolicy';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const PrivacyPolicy = () => <PrivacyPolicyComponent />;

PrivacyPolicy.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.PRIVACY_POLICY));
	return {
		pageType: PAGE_TYPE.PRIVACY_POLICY,
	};
};

export default PrivacyPolicy;
