import React from 'react';

import CancellationPage from 'Components/desktop/alts-cancel';

const ReferralElements = ({ bookingId, zendeskId }: any) => {
	return <CancellationPage bookingId={bookingId} zendeskId={zendeskId} />;
};

ReferralElements.getInitialProps = async (ctx: any) => {
	const { query } = ctx;
	const { slug } = query;

	const [bookingId, zendeskId] = slug?.split('-') || [];

	return {
		bookingId,
		zendeskId,
	};
};

export default ReferralElements;
