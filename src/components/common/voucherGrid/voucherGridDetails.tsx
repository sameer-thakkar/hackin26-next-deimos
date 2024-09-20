import React from 'react';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

import {
	InventoryType,
	TVoucherGridDetailProps,
} from '../vouchers/voucher/interface';

import {
	LineDivider,
	SpanFourResponsiveContainer,
	SpanOneContainer,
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
	guidedTourLanguageCode,
	inventoryType,
}: Readonly<TVoucherGridDetailProps>) {
	const partnerReferenceNumberList = partnerReferenceNumber
		?.replace(/, /g, ' ')
		?.split(',');
	const vendorContactInfoList = vendorContactInfo?.split(',') ?? false;

	let guidedTourLanguage;

	if (guidedTourLanguageCode) {
		if (typeof guidedTourLanguage === 'string') {
			guidedTourLanguage =
				strings.GUIDED_TOUR_LANGUAGES[guidedTourLanguageCode as string];
		} else {
			guidedTourLanguage =
				(guidedTourLanguageCode as string[])
					?.map((lang: string) => strings.GUIDED_TOUR_LANGUAGES[lang])
					.join(', ') ?? '';
		}
	}

	const startTimeHeading = (inventoryType: InventoryType) => {
		switch (inventoryType) {
			case InventoryType.FIXED_START_FLEXIBLE_DURATION:
				return strings.VOUCHER.GRID.TIME;
			case InventoryType.FIXED_START_FIXED_DURATION:
				return strings.VOUCHER.GRID.START_TIME;
			case InventoryType.FLEXIBLE_START_FLEXIBLE_DURATION:
			case InventoryType.FLEXIBLE_START_FIXED_DURATION:
				return strings.VOUCHER.GRID.OPENING_TIME;
			default:
				return null;
		}
	};

	return (
		<VoucherGridContainer data-testid='qaid-voucher-grid-container'>
			<SpanTwoResponsiveContainerFixedRowOne>
				<LH4 testId='qaid-purchased-by-heading'>
					{strings.VOUCHER.GRID.PURCHASED_BY}
				</LH4>
				<p
					className='voucher-grid-paragraph'
					data-testid='qaid-customer-name'
				>
					{customerName}
				</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<SpanTwoResponsiveContainerFixedRowOne
				two={!paxPrice && !seatmapDetails}
			>
				<LH4 testId='qaid-guest-heading'>
					{strings.VOUCHER.GRID.GUEST}
				</LH4>
				<p
					className='voucher-grid-paragraph'
					data-testid='qaid-pax-string'
				>
					{paxString}
				</p>
			</SpanTwoResponsiveContainerFixedRowOne>

			<Conditional if={paxPrice}>
				<SpanTwoResponsiveContainerFixedRowOne>
					<LH4 testId='qaid-price-heading'>
						{strings.VOUCHER.PRICE}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-pax-price'
					>
						{paxPrice}
					</p>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<Conditional if={seatmapDetails}>
				<SpanTwoResponsiveContainerFixedRowOne two>
					<LH4 testId='qaid-seats-heading'>
						{strings.VOUCHER.GRID.SEATS}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-seatmap-details'
					>
						{seatmapDetails}
					</p>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<LineDivider />

			<Conditional if={!isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-experience-date-heading'>
						{strings.VOUCHER.GRID.EXPERIENCE_DATE}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-date'
					>
						{tourDate}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-valid-until-heading'>
						{strings.VOUCHER.GRID.VALID_UNTIL}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-validity'
					>
						{validity}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourStartTime}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-start-time-heading'>
						{startTimeHeading(inventoryType)}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-start-time'
					>
						{tourStartTime}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional
				if={
					tourEndTime &&
					tourEndTime !== '00:00:00' &&
					!isOpenDated &&
					inventoryType ===
						InventoryType.FLEXIBLE_START_FLEXIBLE_DURATION
				}
			>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-end-time-heading'>
						{strings.VOUCHER.GRID.CLOSING_TIME}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-end-time'
					>
						{tourEndTime}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourDuration}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-duration-heading'>
						{strings.VOUCHER.GRID.DURATION}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-duration'
					>
						{tourDuration}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional
				if={guidedTourLanguage && (!tourDuration || !tourEndTime)}
			>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 data-testid='qaid-language-heading'>
						{strings.LANGUAGE}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-language'
					>
						{guidedTourLanguage}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && !isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<LH4 testId='qaid-valid-until-heading'>
						{strings.VOUCHER.GRID.VALID_UNTIL}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-validity'
					>
						{validity}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={meetingPointAddress || pickupLocation}>
				<>
					<LineDivider />
					<SpanFourResponsiveContainer>
						<LH4 testId='qaid-location-reach-here-heading'>
							{pickupLocation
								? strings.VOUCHER.GRID.PICKUP_LOCATION
								: strings.VOUCHER.GRID.LOCATION_REACH_HERE}
						</LH4>
						<p
							data-testid='qaid-meeting-point-address'
							className='voucher-grid-paragraph'
						>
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
								data-testid='qaid-directions-link'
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

			<Conditional if={guidedTourLanguage && tourDuration && tourEndTime}>
				<SpanOneContainer>
					<LH4 data-testid='qaid-language-heading'>
						{strings.LANGUAGE}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-language'
					>
						{guidedTourLanguage}
					</p>
				</SpanOneContainer>
			</Conditional>

			<Conditional if={vendorName}>
				<SpanTwoContainer>
					<LH4 testId='qaid-local-partner-details-heading'>
						{strings.VOUCHER.GRID.LOCAL_PARTNER_DETAILS}
					</LH4>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-vendor-name'
					>
						{vendorName}
					</p>
					{vendorContactInfo &&
						vendorContactInfoList.map(
							(contactNumber: any, idx: any) => (
								<div key={`contact-${idx}`}>
									<VoucherGridLink
										className='voucher-grid-link'
										href={`tel:${contactNumber}`}
										data-testid={`qaid-vendor-contact-info-${idx}`}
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
					<LH4 testId='qaid-partner-ref-number-heading'>
						{strings.VOUCHER.GRID.PARTNER_REF_NUMBER}
					</LH4>
					{partnerReferenceNumberList.map((number: any, idx: any) => (
						<p
							className='voucher-grid-paragraph'
							key={`ref-${idx}`}
							data-testid={`qaid-partner-ref-number-${idx}`}
						>
							{number}
						</p>
					))}
				</SpanTwoContainer>
			)}
		</VoucherGridContainer>
	);
}
