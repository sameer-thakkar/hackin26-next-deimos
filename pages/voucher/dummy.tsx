import React from 'react';

import VoucherWrapper from 'Containers/common/voucherWrapper';

import HelmetUtilities from 'Utils/helmetUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
import { getQueryString } from 'Utils/voucherUtils';

import { fetchDummyVoucherData } from 'Thunks/voucher';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const getTitle = () => 'Dummy Voucher';

const DummyVouchersPage = (props: any) => {
	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<VoucherWrapper isDummy={true} {...props} />
		</>
	);
};

// @ts-expect-error TS(7031): Binding element 'store' implicitly has an 'any' ty... Remove this comment to see the full error message
DummyVouchersPage.getInitialProps = async ({ store, query, asPath, req }) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { tid, vid, lang } = query;

	if (!tid || !vid) return;

	await store.dispatch(
		fetchDummyVoucherData(tid, vid, getQueryString(query)),
	);

	await store.dispatch(changePage(PAGE_TYPE.VOUCHER));

	return {
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			currentUrl,
			isNoIndex: false,
		},
	};
};

export default DummyVouchersPage;
