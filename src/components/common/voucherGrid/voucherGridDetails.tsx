import React from 'react';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

import { TVoucherGridDetailProps } from '../vouchers/voucher/interface';

import {
	LineDivider,
	SpanFourResponsiveContainer,
	SpanTwoContainer,
	SpanTwoResponsiveContainerFixedRowOne,
	SpanTwoResponsiveContainerFixedRowThree,
	VoucherGridContainer,
	VoucherGridLink,
} from './style';

export default function VoucherGridDetails({
	customerName,
	paxString,
	paxPrice,
	pickupLocation,
	meetingPointAddress,
	meetingPointLongitude,
	meetingPointLatitude,
	tourDuration,
	tourStartTime,
	tourEndTime,
	partnerReferenceNumber,
	validity,
	tourDate,
	seatmapDetails,
	vendorName,
	vendorContactInfo,
	isOpenDated,
}: Readonly<TVoucherGridDetailProps>) {
	const partnerReferenceNumberList = partnerReferenceNumber
		?.replace(/, /g, ' ')
		?.split(',');
	const vendorContactInfoList = vendorContactInfo?.split(',') ?? false;

	return (
		<VoucherGridContainer>
			<SpanTwoResponsiveContainerFixedRowOne>
				<LH4>{strings.VOUCHER.GRID.PURCHASED_BY}</LH4>
				<p className='voucher-grid-paragraph'>{customerName}</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<SpanTwoResponsiveContainerFixedRowOne
				two={!paxPrice && !seatmapDetails}
			>
				<LH4>{strings.VOUCHER.GRID.GUEST}</LH4>
				<p className='voucher-grid-paragraph'>{paxString}</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<Conditional if={paxPrice}>
				<SpanTwoResponsiveContainerFixedRowOne>
					<LH4>{strings.VOUCHER.PRICE}</LH4>
					<p className='voucher-grid-paragraph'>{paxPrice}</p>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<Conditional if={seatmapDetails}>
				<SpanTwoResponsiveContainerFixedRowOne two>
					<LH4>{strings.VOUCHER.GRID.SEATS}</LH4>
					<p className='voucher-grid-paragraph'>{seatmapDetails}</p>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<LineDivider />

			<Conditional if={!isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.EXPERIENCE_DATE}</LH4>
					<p className='voucher-grid-paragraph'>{tourDate}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.VALID_UNTIL}</LH4>
					<p className='voucher-grid-paragraph'>{validity}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourStartTime}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.START_TIME}</LH4>
					<p className='voucher-grid-paragraph'>{tourStartTime}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional
				if={tourEndTime && tourEndTime !== '00:00:00' && !isOpenDated}
			>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.END_TIME}</LH4>
					<p className='voucher-grid-paragraph'>{tourEndTime}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourDuration}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.DURATION}</LH4>
					<p className='voucher-grid-paragraph'>{tourDuration}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && !isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER.GRID.VALID_UNTIL}</LH4>
					<p className='voucher-grid-paragraph'>{validity}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={meetingPointAddress || pickupLocation}>
				<>
					<LineDivider />
					<SpanFourResponsiveContainer>
						<LH4>
							{pickupLocation
								? strings.VOUCHER.GRID.PICKUP_LOCATION
								: strings.VOUCHER.GRID.LOCATION_REACH_HERE}
						</LH4>
						<p className='voucher-grid-paragraph'>
							{pickupLocation ?? meetingPointAddress}
						</p>
						<Conditional
							if={meetingPointLatitude && !pickupLocation}
						>
							<VoucherGridLink
								href={`https://www.google.com/maps/search/?api=1&query=${meetingPointLatitude},${meetingPointLongitude}`}
								target='_blank'
								rel='noreferrer'
								className='voucher-grid-link'
							>
								<LSpan className='directions'>
									{strings.VOUCHER.GRID.DIRECTIONS}
								</LSpan>
							</VoucherGridLink>
						</Conditional>
					</SpanFourResponsiveContainer>
				</>
			</Conditional>
			<LineDivider />

			<Conditional if={vendorName}>
				<SpanTwoContainer>
					<LH4>{strings.VOUCHER.GRID.LOCAL_PARTNER_DETAILS}</LH4>
					<p className='voucher-grid-paragraph'>{vendorName}</p>
					{vendorContactInfo &&
						vendorContactInfoList.map(
							(contactNumber: any, idx: any) => (
								<div key={`contact-${idx}`}>
									<VoucherGridLink
										className='voucher-grid-link'
										href={`tel:${contactNumber}`}
									>
										{contactNumber}
									</VoucherGridLink>
								</div>
							),
						)}
				</SpanTwoContainer>
			</Conditional>

			{partnerReferenceNumber && (
				<SpanTwoContainer>
					<LH4>{strings.VOUCHER.GRID.PARTNER_REF_NUMBER}</LH4>
					{partnerReferenceNumberList.map((number: any, idx: any) => (
						<p
							className='voucher-grid-paragraph'
							key={`ref-${idx}`}
						>
							{number}
						</p>
					))}
				</SpanTwoContainer>
			)}
		</VoucherGridContainer>
	);
}
