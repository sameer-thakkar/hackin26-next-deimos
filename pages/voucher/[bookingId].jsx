import React from 'react';

import VoucherWrapper from 'Containers/common/voucherWrapper';

import HelmetUtilities from 'Utils/helmetUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { fetchVoucherData } from 'Thunks/voucher';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const getTitle = () => 'Voucher';

const VouchersPage = props => {
	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<VoucherWrapper {...props} />
		</>
	);
};

VouchersPage.getInitialProps = async ({ query, store, asPath, req }) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { bookingId, secureBookingId, lang } = query;

	if (!bookingId && !secureBookingId) return;

	await store.dispatch(fetchVoucherData(secureBookingId, lang ?? 'en'));
	await store.dispatch(changePage(PAGE_TYPE.VOUCHER));

	return {
		bookingId,
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			currentUrl,
			isNoIndex: false,
		},
	};
};

export default VouchersPage;
