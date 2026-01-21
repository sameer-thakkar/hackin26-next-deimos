import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { BOOKING_STATUS } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import CancelledVoucher from 'Components/common/vouchers/cancelledVoucher/cancelledVoucher';
import PendingVoucher from 'Components/common/vouchers/pendingVoucher/pendingVoucher';
import type { TVoucherData } from 'Components/common/vouchers/voucher/interface';
import { PageBreakHR } from 'Components/common/vouchers/voucher/styles';
import VoucherBody from 'Components/common/vouchers/voucher/voucherBody';

import { trackEvent } from 'Utils/analytics';
import { getLocalizationLabels } from 'Utils/localizationUtils';
import { getVoucherData } from 'Utils/stateUtils';
import { getVoucherBookingList } from 'Utils/voucherUtils';

import { changeLocalizedContentLanguage } from 'Actions/language';

import { strings } from 'Constants/strings';

export function StatelessVoucherWrapper({
	voucherData,
	isDummy = false,
	changeVoucherLanguage,
}: {
	voucherData: TVoucherData['bookingDetails'];
	isDummy?: boolean;
	changeVoucherLanguage?(arg: { lang: string }): void;
}) {
	const isMultiPage = voucherData.multiplePage;
	const isCancelled =
		voucherData.status === BOOKING_STATUS.CANCELLED ||
		voucherData.status === BOOKING_STATUS.REFUNDED ||
		voucherData.status === BOOKING_STATUS.UNCAPTURED;
	const isPending = voucherData.status === BOOKING_STATUS.PENDING;
	const [voucherLanguageData, setVoucherLanguageData] = useState('en');

	useEffect(() => {
		if (!voucherData) return;
		const setVoucherLanguage = async () => {
			const language = voucherData.language?.toLowerCase();
			const localizedStrings = await getLocalizationLabels({
				lang: language,
			});
			if (localizedStrings) {
				strings.setContent({ default: localizedStrings });
				changeVoucherLanguage?.({ lang: language });
				setVoucherLanguageData(language);
			}
		};
		setVoucherLanguage();
		trackEvent({
			eventName: 'Voucher Details Page Viewed',
			'Voucher Status': voucherData?.status,
			'Voucher Language': voucherData?.language,
			'Tickets Count': voucherData?.tickets?.length,
			'Service Name': 'Deimos',
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [voucherData]);

	if (isCancelled) return <CancelledVoucher language={voucherLanguageData} />;

	if (isPending)
		return (
			<PendingVoucher
				bookingDetails={voucherData}
				language={voucherLanguageData}
			/>
		);

	if (isMultiPage && voucherData?.tickets?.length > 1) {
		const voucherDataList = getVoucherBookingList(voucherData);
		return (
			<div className='multi-page-voucher'>
				{voucherDataList.map((voucher: any, idx: any) => (
					<>
						<VoucherBody
							bookingDetails={voucher}
							isDummy={isDummy}
							pages={voucherData.tickets.length}
							currentPage={idx + 1}
							key={`voucher-${idx}`}
						/>

						<Conditional if={idx + 1 < voucherDataList?.length}>
							<PageBreakHR />
						</Conditional>
					</>
				))}
			</div>
		);
	}

	return <VoucherBody bookingDetails={voucherData} isDummy={isDummy} />;
}

const mapDispatchToProps = {
	changeVoucherLanguage: changeLocalizedContentLanguage,
};

export const mapStateToProps = (state: any) => {
	return {
		voucherData: getVoucherData(state),
	};
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(StatelessVoucherWrapper),
);
