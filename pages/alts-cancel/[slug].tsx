import React from 'react';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import CancellationPage from 'Components/desktop/alts-cancel';

import { wrapper } from 'Store/configureStore';

const ReferralElements = ({ bookingId, zendeskId }: any) => {
	return <CancellationPage bookingId={bookingId} zendeskId={zendeskId} />;
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query } = ctx;
		const { slug } = query;
		const [bookingId, zendeskId] = (slug as string)?.split('-') || [];

		await loadCommonData(context, store);
		const common = getCommonProps(context);

		return {
			props: { ...getAppCommonPageProps(common), bookingId, zendeskId },
		};
	},
);

export default ReferralElements;
