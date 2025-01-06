import React, { useEffect, useState } from 'react';

import { StatelessVoucherWrapper } from 'Containers/common/voucherWrapper';

import type { TVoucherData } from 'Components/common/vouchers/voucher/interface';

import HelmetUtilities from 'Utils/helmetUtils';

/**
 * This is a embed page for the voucher. This page is used on Hub platform (https://hub.headout.com/) to
 * show Supply Partners their latest voucher updates on the fly before the voucher is live.
 */
const EmbedVoucherPage = () => {
	const [voucherData, setVoucherData] = useState<
		TVoucherData['bookingDetails'] | null
	>(null);

	useEffect(() => {
		const handleMessage = (event: WindowEventMap['message']) => {
			const messageData = event.data;

			const isVoucherData =
				typeof messageData === 'object' &&
				Object.hasOwn(messageData, 'redemptionInstructionV2');

			if (isVoucherData) setVoucherData(messageData);
		};

		window.addEventListener('message', handleMessage);

		return () => window.removeEventListener('message', handleMessage);
	}, []);

	if (!voucherData) return;

	return (
		<>
			<HelmetUtilities
				// @ts-expect-error
				title='Voucher Embed'
				isNoIndex={true}
			/>
			<StatelessVoucherWrapper
				isDummy={false}
				voucherData={voucherData}
			/>
		</>
	);
};

export default EmbedVoucherPage;
