import React from 'react';
import Image from 'next/image';
import dayjs from 'dayjs';

import Logo from 'Containers/common/logo';

import HelpSection from 'Components/common/helpSection/helpSection';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';

import { InfoIcon } from 'Assets/svg/infoIcon';

import { strings } from 'Constants/strings';

import { LineDivider } from '../commonStyles';
import { TVoucherData } from '../voucher/interface';

import { PendingVoucherContainer } from './styles';

interface IPendingVoucher extends TVoucherData {
	language: string;
}

export default function PendingVoucher({
	bookingDetails,
	language,
}: Pick<IPendingVoucher, 'bookingDetails' | 'language'>) {
	const {
		extraInformationHtml,
		bookingID,
		tour,
		comboProduct,
		tourStartTime,
		tourDate,
		vendor,
	} = bookingDetails;

	const displayTourName = comboProduct
		? tour?.parentTourGroupName
		: tour?.tourGroupName;

	return (
		<PendingVoucherContainer>
			<div className='flex-container'>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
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
				<h2>{displayTourName}</h2>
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
