import React from 'react';
import { strings } from 'Constants/strings';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

const VoucherGridContainer = styled.div`
	display: grid;
	gap: 16px;

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY[66]};
	}

	.voucherGridP {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};

		@media only screen and (max-width: 640px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${colors.GREY_DS.G2};
		}
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		grid-template-columns: repeat(4, minmax(0, 1fr));

		h4 {
			margin-bottom: 2px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		grid-template-columns: repeat(1, minmax(0, 1fr));

		h4 {
			margin-bottom: 4px;
		}
	}
`;

const SpanTwoResponsiveContainerFixedRowOne = styled.div`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: span 1 / span 1;
		grid-row: 1;
	}
`;

const SpanTwoResponsiveContainerFixedRowThree = styled.div`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: span 1 / span 1;
		grid-row: 3;
	}
`;

const SpanFourResponsiveContainer = styled.div`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: span 4 / span 4;
		grid-row: 5;
	}
`;

const SpanTwoContainer = styled.div`
	grid-column: span 2 / span 2;
`;

const LineDivider = styled.div`
	display: none;
	@media only screen and (min-width: 720px), print {
		display: block;
		grid-column: span 4 / span 4;
		border-top: 1px solid ${colors.GREY_DS.G6};
	}
`;

const VoucherGridLink = styled.a`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};

	.directions {
		margin-top: 2px;
	}

	@media only screen and (max-width: 640px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};

		.directions {
			margin-top: 4px;
		}
	}
`;

export default function VoucherGridDetails({
	customerName,
	paxString,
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
}) {
	const partnerReferenceNumberList =
		partnerReferenceNumber &&
		partnerReferenceNumber.replace(/, /g, ' ').split(',');
	const vendorContactInfoList = vendorContactInfo
		? vendorContactInfo.split(',')
		: false;

	return (
		<VoucherGridContainer>
			<SpanTwoResponsiveContainerFixedRowOne>
				<LH4>{strings.VOUCHER_GRID_PURCHASED_BY}</LH4>
				<p className='voucherGridP'>{customerName}</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<SpanTwoResponsiveContainerFixedRowOne>
				<LH4>{strings.VOUCHER_GRID_GUEST}</LH4>
				<p className='voucherGridP'>{paxString}</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<Conditional if={seatmapDetails}>
				<SpanTwoContainer>
					<LH4>{strings.VOUCHER_GRID_SEATS}</LH4>
					<p className='voucherGridP'>{seatmapDetails}</p>
				</SpanTwoContainer>
			</Conditional>

			<LineDivider />

			<Conditional if={!isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_EXPERIENCE_DATE}</LH4>
					<p className='voucherGridP'>{tourDate}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_VALID_UNTIL}</LH4>
					<p className='voucherGridP'>{validity}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourStartTime}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_START_TIME}</LH4>
					<p className='voucherGridP'>{tourStartTime}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional
				if={tourEndTime && tourEndTime !== '00:00:00' && !isOpenDated}
			>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_END_TIME}</LH4>
					<p className='voucherGridP'>{tourEndTime}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourDuration}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_DURATION}</LH4>
					<p className='voucherGridP'>{tourDuration}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && !isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4>{strings.VOUCHER_GRID_VALID_UNTIL}</LH4>
					<p className='voucherGridP'>{validity}</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={meetingPointAddress}>
				<>
					<LineDivider />

					<SpanFourResponsiveContainer>
						<LH4>{strings.VOUCHER_GRID_LOCATION_REACH_HERE}</LH4>
						<p className='voucherGridP'>{meetingPointAddress}</p>
						<Conditional if={meetingPointLatitude}>
							<VoucherGridLink
								href={`https://www.google.com/maps/search/?api=1&query=${meetingPointLatitude},${meetingPointLongitude}`}
								target='_blank'
								rel='noreferrer'
								className='voucher-grid-link'
							>
								<LSpan className='directions'>
									{strings.VOUCHER_GRID_DIRECTIONS}
								</LSpan>
							</VoucherGridLink>
						</Conditional>
					</SpanFourResponsiveContainer>
				</>
			</Conditional>
			<LineDivider />

			<Conditional if={vendorName}>
				<SpanTwoContainer>
					<LH4>{strings.VOUCHER_GRID_LOCAL_PARTNER_DETAILS}</LH4>
					<p className='voucherGridP'>{vendorName}</p>
					{vendorContactInfo &&
						vendorContactInfoList.map((contactNumber, idx) => (
							<div key={`contact-${idx}`}>
								<VoucherGridLink
									className='voucher-grid-link'
									href={`tel:${contactNumber}`}
								>
									{contactNumber}
								</VoucherGridLink>
							</div>
						))}
				</SpanTwoContainer>
			</Conditional>

			{partnerReferenceNumber && (
				<SpanTwoContainer>
					<LH4>{strings.VOUCHER_GRID_PARTNER_REF_NUMBER}</LH4>
					{partnerReferenceNumberList.map((number, idx) => (
						<p className='voucherGridP' key={`ref-${idx}`}>
							{number}
						</p>
					))}
				</SpanTwoContainer>
			)}
		</VoucherGridContainer>
	);
}
