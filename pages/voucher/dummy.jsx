import React from 'react';
import VoucherWrapper from 'Containers/common/voucherWrapper';
import { fetchDummyVoucherData } from 'Thunks/voucher';

/* Utilities */
import { getQueryString } from 'Utils/vouchers/voucherUtils';
import { PAGE_TYPE } from 'Constants/constants';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
import HelmetUtilities from 'Utils/helmetUtils';

/* Redux Store */
import { changePage } from 'Actions/page';

const getTitle = () => 'Dummy Voucher';

const DummyVouchersPage = props => {
	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<VoucherWrapper isDummy={true} {...props} />
		</>
	);
};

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
