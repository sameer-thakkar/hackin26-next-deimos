import React from 'react';
import Logo from 'Containers/common/logo';
import Image from 'next/image';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';
import dayjs from 'dayjs';
import { InfoIcon } from 'Assets/svg/infoIcon';
import { LineDivider } from '../commonStyles';
import HelpSection from 'Components/common/helpSection/helpSection';
import { PendingVoucherContainer } from './styles';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import { strings } from 'Constants/strings';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';

export default function PendingVoucher({ bookingDetails, language }) {
	const {
		extraInformationHtml,
		bookingID,
		tour,
		tourStartTime,
		tourDate,
		vendor,
	} = bookingDetails;

	return (
		<PendingVoucherContainer>
			<div className='flex-container'>
				<Logo clickUrl={'/'} />
				<LH3>
					{strings.VOUCHER.BOOKING_ID} {bookingID}
				</LH3>
			</div>
			<LineDivider />
			<div className=''>
				<div className='flex-container'>
					<LH2>{strings.VOUCHER.PENDING.EVENT_DETAILS}</LH2>
					{vendor.imageUrl && (
						<div className=''>
							<Image
								src={vendor.imageUrl}
								alt='Vendor Logo'
								width={124}
								height={72}
							/>
						</div>
					)}
				</div>
				<h2>{tour.tourGroupName}</h2>
				<h4>
					{tourDate ? dayjs(tourDate).format('MMM DD, YYYY') : ''},{' '}
					{tourStartTime
						? dayjs(`${tourDate} ${tourStartTime}`).format(
								'hh:mm A',
						  )
						: ''}
				</h4>
			</div>
			<div className='status'>
				<InfoIcon />
				<div>
					<LH3>{strings.VOUCHER.PENDING.STATUS_PENDING}</LH3>
					<LP>
						{strings.VOUCHER.PENDING.RESERVATION_UNDER_PROGRESS}
					</LP>
					<LP>{strings.VOUCHER.PENDING.KINDLY_REFRESH}</LP>
				</div>
			</div>

			<LineDivider />

			<LH2>{strings.VOUCHER.IMPORTANT_INSTRUCTIONS}</LH2>
			<RedemptionInstruction data={extraInformationHtml} />
			<HelpSection className='voucher-pending-note' language={language} />
		</PendingVoucherContainer>
	);
}
