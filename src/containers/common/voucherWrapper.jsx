import React from 'react';
import { getVoucherData } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { BOOKING_STATUS } from '@headout/aqua';
import CancelledVoucher from 'Components/common/vouchers/cancelledVoucher/cancelledVoucher';
import PendingVoucher from 'Components/common/vouchers/pendingVoucher/pendingVoucher';
import { getVoucherBookingList } from 'Utils/vouchers/voucherUtils';
import VoucherBody from 'Components/common/vouchers/voucher/voucherBody';

function VoucherWrapper({ voucherData, isDummy = false }) {
	const isMultiPage = voucherData.multiplePage;
	const isCancelled =
		voucherData.status === BOOKING_STATUS.CANCELLED ||
		voucherData.status === BOOKING_STATUS.REFUNDED ||
		voucherData.status === BOOKING_STATUS.UNCAPTURED;
	const isPending = voucherData.status === BOOKING_STATUS.PENDING;

	const voucherLanguage = voucherData.language?.toLowerCase();

	if (isCancelled) return <CancelledVoucher language={voucherLanguage} />;

	if (isPending)
		return (
			<PendingVoucher
				bookingDetails={voucherData}
				language={voucherLanguage}
			/>
		);

	if (isMultiPage && voucherData.tickets.length > 1) {
		const voucherDataList = getVoucherBookingList(voucherData);
		return (
			<div className='multi-page-voucher'>
				{voucherDataList.map((voucher, idx) => (
					<VoucherBody
						bookingDetails={voucher}
						isDummy={isDummy}
						key={`voucher-${idx}`}
					/>
				))}
			</div>
		);
	}

	return <VoucherBody bookingDetails={voucherData} isDummy={isDummy} />;
}

export const mapStateToProps = state => {
	return {
		voucherData: getVoucherData(state),
	};
};

export default withRouter(connect(mapStateToProps)(VoucherWrapper));
