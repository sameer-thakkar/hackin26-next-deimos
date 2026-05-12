import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import AccountSettings from 'Components/common/accountSettings/accountSettings';

import { PAGE_TYPE } from 'Constants/constants';

const AccountSetting = () => {
	return <AccountSettings />;
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	pageType: PAGE_TYPE.ACCOUNT,
});

export default AccountSetting;
