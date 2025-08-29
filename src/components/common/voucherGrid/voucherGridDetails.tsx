import React from 'react';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

import type {
	TVendorPartnerDetails,
	TVoucherGridDetailProps,
} from '../vouchers/voucher/interface';
import { InventoryType } from '../vouchers/voucher/interface';

import {
	GrayG6Divider,
	LineDivider,
	SpanFour,
	SpanOneContainer,
	SpanTwoContainer,
	SpanTwoResponsiveContainerFixedRowOne,
	SpanTwoResponsiveContainerFixedRowThree,
	VoucherGridContainer,
	VoucherGridLink,
} from './style';
import { VoucherGridCellLabel, VoucherGridCellValue } from './voucherGridCell';

export default function VoucherGridDetails({
	customerName,
	paxString,
	paxPrice,
	pickupLocation,
	locationDetails,
	meetingPointAddress,
	meetingPointLongitude,
	meetingPointLatitude,
	tourDuration,
	tourStartTime,
	tourEndTime,
	validity,
	tourDate,
	seatmapDetails,
	isOpenDated,
	guidedTourLanguageCode,
	inventoryType,
	filterValues,
	filterType,
	hasStructuredRedemptionInstruction,
	pickupTimeDisplay,
	pickupLocationImportantNotes,
}: Readonly<TVoucherGridDetailProps>) {
	let guidedTourLanguage;
	let filters;

	if (guidedTourLanguageCode) {
		guidedTourLanguage =
			guidedTourLanguageCode?.map((lang: string) => lang).join(', ') ??
			'';
	}
	if (!guidedTourLanguage && filterValues && filterValues.length > 0) {
		filters =
			filterValues?.map((filter: string) => filter).join(', ') ?? '';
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
				<VoucherGridCellLabel testId='qaid-purchased-by-heading'>
					{strings.VOUCHER.GRID.PURCHASED_BY}
				</VoucherGridCellLabel>
				<VoucherGridCellValue data-testid='qaid-customer-name'>
					{customerName}
				</VoucherGridCellValue>
			</SpanTwoResponsiveContainerFixedRowOne>

			<SpanTwoResponsiveContainerFixedRowOne
				two={!paxPrice && !seatmapDetails}
			>
				<VoucherGridCellLabel testId='qaid-guest-heading'>
					{strings.VOUCHER.GRID.GUEST}
				</VoucherGridCellLabel>
				<VoucherGridCellValue data-testid='qaid-pax-string'>
					{paxString}
				</VoucherGridCellValue>
			</SpanTwoResponsiveContainerFixedRowOne>

			<Conditional if={paxPrice}>
				<SpanTwoResponsiveContainerFixedRowOne>
					<VoucherGridCellLabel testId='qaid-price-heading'>
						{strings.VOUCHER.PRICE}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-pax-price'>
						{paxPrice}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<Conditional if={seatmapDetails}>
				<SpanTwoResponsiveContainerFixedRowOne two>
					<VoucherGridCellLabel testId='qaid-seats-heading'>
						{strings.VOUCHER.GRID.SEATS}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-seatmap-details'>
						{seatmapDetails}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowOne>
			</Conditional>

			<LineDivider />

			<Conditional if={!isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-experience-date-heading'>
						{strings.VOUCHER.GRID.EXPERIENCE_DATE}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-date'>
						{tourDate}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-valid-until-heading'>
						{strings.VOUCHER.GRID.VALID_UNTIL}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-validity'>
						{validity}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourStartTime}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-start-time-heading'>
						{startTimeHeading(inventoryType)}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-start-time'>
						{tourStartTime}
					</VoucherGridCellValue>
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
					<VoucherGridCellLabel testId='qaid-end-time-heading'>
						{strings.VOUCHER.GRID.CLOSING_TIME}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-end-time'>
						{tourEndTime}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={tourDuration}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-duration-heading'>
						{strings.VOUCHER.GRID.DURATION}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-duration'>
						{tourDuration}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional
				if={guidedTourLanguage && (!tourDuration || !tourEndTime)}
			>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-language-heading'>
						{strings.LANGUAGE}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-language'>
						{guidedTourLanguage}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={filters && (!tourDuration || !tourEndTime)}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-language-heading'>
						{filterType}
					</VoucherGridCellLabel>
					<p
						className='voucher-grid-paragraph'
						data-testid='qaid-tour-language'
					>
						{filters}
					</p>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={validity && !isOpenDated}>
				<SpanTwoResponsiveContainerFixedRowThree>
					<VoucherGridCellLabel testId='qaid-valid-until-heading'>
						{strings.VOUCHER.GRID.VALID_UNTIL}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-validity'>
						{validity}
					</VoucherGridCellValue>
				</SpanTwoResponsiveContainerFixedRowThree>
			</Conditional>

			<Conditional if={guidedTourLanguage && tourDuration && tourEndTime}>
				<SpanOneContainer>
					<VoucherGridCellLabel testId='qaid-language-heading'>
						{strings.LANGUAGE}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-tour-language'>
						{guidedTourLanguage}
					</VoucherGridCellValue>
				</SpanOneContainer>
			</Conditional>

			<Conditional
				if={
					// Show this if pickup location is available otherwise show meeting point address if structured redemption instruction is not available
					pickupLocation ||
					(!hasStructuredRedemptionInstruction && meetingPointAddress)
				}
			>
				<>
					<LineDivider />
					{hasStructuredRedemptionInstruction ? null : (
						<>
							<GrayG6Divider />
							<LineDivider />
						</>
					)}
					<SpanFour>
						<VoucherGridCellLabel testId='qaid-location-reach-here-heading'>
							{pickupLocation
								? strings.VOUCHER.GRID.PICKUP_LOCATION
								: strings.VOUCHER.GRID.LOCATION_REACH_HERE}
						</VoucherGridCellLabel>
						<VoucherGridCellValue data-testid='qaid-meeting-point-address'>
							{pickupLocation ?? meetingPointAddress}
						</VoucherGridCellValue>
						<Conditional
							if={
								(pickupLocation &&
									locationDetails?.latitude &&
									locationDetails?.longitude) ||
								(meetingPointLatitude && !pickupLocation)
							}
						>
							<VoucherGridLink
								href={`https://www.google.com/maps/search/?api=1&query=${
									pickupLocation &&
									locationDetails?.latitude &&
									locationDetails?.longitude
										? `${locationDetails.latitude},${locationDetails.longitude}`
										: `${meetingPointLatitude},${meetingPointLongitude}`
								}`}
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
					</SpanFour>
				</>
			</Conditional>

			{/* Pickup Time Section */}
			<Conditional
				if={pickupTimeDisplay && !hasStructuredRedemptionInstruction}
			>
				<LineDivider />
				<SpanFour>
					<VoucherGridCellLabel testId='qaid-pickup-time-heading'>
						{strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_TIME}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-pickup-time'>
						{pickupTimeDisplay}
					</VoucherGridCellValue>
				</SpanFour>
			</Conditional>

			{/* Important Notes Section */}
			<Conditional
				if={
					pickupLocationImportantNotes?.length > 0 &&
					!hasStructuredRedemptionInstruction
				}
			>
				<LineDivider />
				<SpanFour>
					<VoucherGridCellLabel testId='qaid-important-info-heading'>
						{strings.IMPORTANT_INFORMATION}
					</VoucherGridCellLabel>
					{pickupLocationImportantNotes?.map((note, index) => (
						<VoucherGridCellValue
							key={index}
							data-testid={`qaid-important-note-${index}`}
						>
							• {note}
						</VoucherGridCellValue>
					))}
				</SpanFour>
			</Conditional>
		</VoucherGridContainer>
	);
}

export const VoucherPartnerDetailsGrid = ({
	vendorName,
	vendorContactInfo,
	partnerReferenceNumber,
}: TVendorPartnerDetails) => {
	const partnerReferenceNumberList = partnerReferenceNumber
		?.replace(/, /g, ' ')
		?.split(',');
	const vendorContactInfoList = vendorContactInfo?.split(',') ?? [];
	return (
		<VoucherGridContainer data-testid='qaid-voucher-grid-container'>
			<Conditional if={vendorName}>
				<SpanTwoContainer>
					<VoucherGridCellLabel testId='qaid-local-partner-details-heading'>
						{strings.VOUCHER.GRID.LOCAL_PARTNER_DETAILS}
					</VoucherGridCellLabel>
					<VoucherGridCellValue data-testid='qaid-vendor-name'>
						{vendorName}
					</VoucherGridCellValue>
					{vendorContactInfoList.length > 0 &&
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
					<VoucherGridCellLabel testId='qaid-partner-ref-number-heading'>
						{strings.VOUCHER.GRID.PARTNER_REF_NUMBER}
					</VoucherGridCellLabel>
					{partnerReferenceNumberList.map((number: any, idx: any) => (
						<VoucherGridCellValue
							key={`ref-${idx}`}
							data-testid={`qaid-partner-ref-number-${idx}`}
						>
							{number}
						</VoucherGridCellValue>
					))}
				</SpanTwoContainer>
			)}
		</VoucherGridContainer>
	);
};
