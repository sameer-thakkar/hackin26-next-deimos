import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { BOOKING_STATUS } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import CancelledVoucher from 'Components/common/vouchers/cancelledVoucher/cancelledVoucher';
import PendingVoucher from 'Components/common/vouchers/pendingVoucher/pendingVoucher';
import { PageBreakHR } from 'Components/common/vouchers/voucher/styles';
import VoucherBody from 'Components/common/vouchers/voucher/voucherBody';

import { getVoucherData } from 'Utils/stateUtils';
import { getVoucherBookingList } from 'Utils/voucherUtils';

import { changeLanguage } from 'Actions/language';

function VoucherWrapper({ voucherData, isDummy = false }: any) {
	const isMultiPage = voucherData.multiplePage;
	const isCancelled =
		voucherData.status === BOOKING_STATUS.CANCELLED ||
		voucherData.status === BOOKING_STATUS.REFUNDED ||
		voucherData.status === BOOKING_STATUS.UNCAPTURED;
	const isPending = voucherData.status === BOOKING_STATUS.PENDING;

	const voucherLanguage = voucherData.language?.toLowerCase();

	useEffect(() => {
		changeLanguage({
			code: voucherLanguage,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (isCancelled) return <CancelledVoucher language={voucherLanguage} />;

	if (isPending)
		return (
			<PendingVoucher
				bookingDetails={voucherData}
				language={voucherLanguage}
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

export const mapStateToProps = (state: any) => {
	return {
		voucherData: getVoucherData(state),
	};
};

export default withRouter(connect(mapStateToProps)(VoucherWrapper));
