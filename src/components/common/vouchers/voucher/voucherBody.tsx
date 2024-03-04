import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import dayjs from 'dayjs';

import Logo from 'Containers/common/logo';

import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import DisneyVoucherDetails from 'Components/common/disneyVoucher/disneyVoucherDetails';
import HelpNumbers from 'Components/common/helpNumbers/helpNumbers';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';
import TicketSection from 'Components/common/ticketSection/ticketSection';
import VoucherGridDetails from 'Components/common/voucherGrid/voucherGridDetails';

import { getBaseUrl } from 'Utils/urlUtils';
import {
	getIsDurationFixed,
	getPaxDetailString,
	getSeatmapDetailString,
	getTicket,
	getValidity,
	timeConversion,
} from 'Utils/voucherUtils';

import { strings } from 'Constants/strings';

import {
	EAdditionalVoucherFields,
	ETourType,
	TicketRedemptionMethods,
	TicketVisibilityOverride,
	TVoucherData,
} from './interface';
import {
	PageIndicator,
	VendorImage,
	VoucherCancellationPolicy,
	VoucherContainer,
	VoucherFooterSection,
	VoucherHeaderContainer,
	VoucherHelpSection,
	VoucherLogoContainer,
	VoucherPaxDetails,
	VoucherTicketContainer,
} from './styles';

const CalloutBanner = dynamic(
	import(
		/* webpackChunkName: 'CalloutBanner' */ 'Components/common/callout/calloutBanner'
	),
);

const VoucherBody = ({
	bookingDetails,
	isDummy,
	pages,
	currentPage = 1,
}: TVoucherData) => {
	const [isFooterOpen, setIsFooterOpen] = useState<boolean>(true);

	const {
		extraInformationHtml,
		bookingID,
		bookingCreationDate,
		customerName,
		paxDetails,
		comboProduct,
		tour: {
			parentTourGroupName,
			tourGroupName,
			tourName,
			meetingPointAddress,
			meetingPointLongitude,
			meetingPointLatitude,
		},
		tourDuration,
		tourStartTime,
		tourEndTime,
		tourInventoryType,
		tourType,
		partnerReferenceNumber,
		validity,
		tourDate,
		seatmapDetails,
		vendor: { name: vendorName, imageUrl: vendorImage, vendorContactInfo },
		tickets,
		calloutVisibilityOverride,
		ticketRedemptionMethod,
		cancellationPolicy: cancellation,
		experienceCountry: experience,
		cardCountry: card,
		isOpenDated,
		slotSubmissionLink,
		availableSlotsLink,
		bookingAdvanceHour,
		multiplePage,
		showPaxPriceForMultiPageVoucher,
		metaData,
		paxIndividualDetails,
		bookingCurrencyCode,
		language,
		pickupLocation,
	} = bookingDetails;

	const escortedEntry =
		ticketRedemptionMethod === TicketRedemptionMethods.ESCORTED_ENTRY;
	const exchangeForTicket =
		ticketRedemptionMethod === TicketRedemptionMethods.EXCHANGE_FOR_TICKET;
	const { ticketType, multipleTickets } = getTicket(tickets);
	const hideAttachments: boolean =
		calloutVisibilityOverride === TicketVisibilityOverride.HIDE ||
		slotSubmissionLink?.length > 0 ||
		!tickets ||
		tickets?.length < 1;
	const experienceCountry: string = experience;
	const cardCountry: string = card;
	const cancellationPolicy: string = cancellation;
	const isDurationFixed = getIsDurationFixed(tourInventoryType);
	const isDisneyVoucher = metaData?.isDisneyVoucher ?? false;
	const shouldShowPaxPrice =
		isDisneyVoucher || (multiplePage && showPaxPriceForMultiPageVoucher);
	const paxSellingPrice =
		bookingCurrencyCode && paxDetails
			? `${bookingCurrencyCode} ${
					paxIndividualDetails?.paxPrice ?? paxDetails[0]?.paxPrice
			  }`
			: null;
	const tourGroupHeadingDisplay = comboProduct
		? parentTourGroupName
		: tourGroupName;

	const getVoucherTicketHeading = (): string => {
		switch (true) {
			case tourType === ETourType.AIRPORT_TRANSFER:
				return strings.VOUCHER.TRACKING_LINK;
			case multipleTickets || (ticketType.pdf?.length ?? 0) >= 1:
				return strings.VOUCHER.YOUR_TICKET;
			case (ticketType.text?.length ?? 0) >= 1:
				return strings.VOUCHER.CONFIRMATION_NUMBER;
			default:
				return strings.VOUCHER.SCAN_TICKETS;
		}
	};

	return (
		<VoucherContainer>
			<VoucherLogoContainer>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
				<Logo clickUrl={'/'} />
			</VoucherLogoContainer>

			<Conditional if={isDummy}>
				<CalloutBanner type={CalloutBannerTypes.isDummy} />
			</Conditional>

			<Conditional if={multiplePage}>
				<PageIndicator>
					<Image
						width={12}
						height={14}
						alt='Ticket Icon'
						src='https://cdn-imgix-open.headout.com/voucher/ticketIcon.svg'
					/>
					<p className='page-count'>
						{strings.formatString(
							strings.VOUCHER.TICKET_PAX_COUNT,
							currentPage ?? 1,
							pages ?? 1,
						)}
					</p>
				</PageIndicator>
			</Conditional>
			<VoucherHeaderContainer>
				<div>
					<LH3>
						{isDisneyVoucher
							? `${metaData.disneyBookingId}`
							: `${strings.VOUCHER.BOOKING_ID} ${bookingID}`}
					</LH3>
					<h2>{tourGroupHeadingDisplay}</h2>
					<p className='tour-name'>{tourName}</p>
				</div>

				<Conditional if={vendorImage}>
					<VendorImage>
						<Image
							width='100%'
							height='100%'
							alt='tmp'
							src={vendorImage}
						/>
					</VendorImage>
				</Conditional>
			</VoucherHeaderContainer>
			<VoucherTicketContainer>
				<Conditional
					if={
						calloutVisibilityOverride !==
						TicketVisibilityOverride.HIDE
					}
				>
					<hr />
				</Conditional>

				<Conditional if={!hideAttachments}>
					<div className='voucher-ticket-header'>
						<LH2>{getVoucherTicketHeading()}</LH2>
						<Conditional if={multipleTickets}>
							<LP className='ticket-subheading'>
								{strings.VOUCHER.DOWNLOAD_AND_SHOW}
							</LP>
						</Conditional>

						<Conditional
							if={ticketType.pdf?.length >= 1 && !multipleTickets}
						>
							<LP className='ticket-subheading'>
								{tourType === ETourType.AIRPORT_TRANSFER
									? strings.VOUCHER
											.ACCESS_DRIVER_AND_RIDE_DETAILS
									: strings.VOUCHER
											.DOWNLOAD_AND_SHOW_PARAGRAPH}
							</LP>
						</Conditional>
					</div>
				</Conditional>

				<Conditional if={escortedEntry}>
					<CalloutBanner type={CalloutBannerTypes.isEscortedEntry} />
				</Conditional>

				<Conditional if={exchangeForTicket}>
					<CalloutBanner type={CalloutBannerTypes.isTicketExchange} />
				</Conditional>

				<Conditional if={slotSubmissionLink}>
					<CalloutBanner
						type={CalloutBannerTypes.isPseudoOpenDated}
						availableSlotsLink={availableSlotsLink}
						bookingAdvanceHour={bookingAdvanceHour}
						slotSubmissionLink={slotSubmissionLink}
					/>
				</Conditional>

				<Conditional if={!hideAttachments}>
					<TicketSection
						ticketType={ticketType}
						multipleTickets={multipleTickets}
						isDummy={isDummy}
						isDisneyVoucher={isDisneyVoucher}
						tourType={tourType}
					/>
					<hr />
				</Conditional>
			</VoucherTicketContainer>
			<VoucherPaxDetails>
				<LH2>{strings.VOUCHER.BOOKING_DETAILS}</LH2>
				<VoucherGridDetails
					customerName={customerName}
					pickupLocation={pickupLocation}
					meetingPointAddress={meetingPointAddress}
					meetingPointLongitude={meetingPointLongitude}
					meetingPointLatitude={meetingPointLatitude}
					tourDuration={
						tourDuration && isDurationFixed
							? timeConversion(tourDuration)
							: undefined
					}
					tourStartTime={
						tourStartTime && !isDisneyVoucher
							? dayjs(`${tourDate} ${tourStartTime}`).format(
									'hh:mm A',
							  )
							: undefined
					}
					tourEndTime={
						tourEndTime && !isDisneyVoucher
							? dayjs(`${tourDate} ${tourEndTime}`).format(
									'hh:mm A',
							  )
							: undefined
					}
					partnerReferenceNumber={partnerReferenceNumber}
					validity={getValidity(validity, language)}
					tourDate={
						tourDate
							? dayjs(tourDate).format('MMM DD, YYYY')
							: undefined
					}
					isOpenDated={isOpenDated}
					seatmapDetails={getSeatmapDetailString(seatmapDetails)}
					vendorName={vendorName}
					vendorContactInfo={vendorContactInfo}
					paxPrice={shouldShowPaxPrice ? paxSellingPrice : null}
					paxString={
						multiplePage
							? paxIndividualDetails?.paxString ??
							  `1 ${paxDetails[currentPage - 1].displayName}`
							: getPaxDetailString(paxDetails)
					}
				/>
			</VoucherPaxDetails>

			<Conditional if={extraInformationHtml}>
				<div>
					<hr />
					<VoucherFooterSection
						onClick={() => setIsFooterOpen(prev => !prev)}
						open
					>
						<summary className='flex-row'>
							<LH1>{strings.VOUCHER.IMPORTANT_INSTRUCTIONS}</LH1>
							<div
								className={`arrow-icon ${
									isFooterOpen ? 'rotate' : ''
								}`}
							>
								<svg
									width='16'
									height='11'
									viewBox='0 0 20 11'
									fill='none'
									xmlns='http://www.w3.org/2000/svg'
								>
									<path
										d='M1 1L10.3333 9L19 1'
										stroke='#444'
										strokeWidth='2'
									></path>
								</svg>
							</div>
						</summary>
						<div className='redemption-instruction'>
							<RedemptionInstruction
								data={extraInformationHtml}
							/>
						</div>
					</VoucherFooterSection>
				</div>
			</Conditional>

			<Conditional if={cancellationPolicy}>
				<div>
					<hr />
					<VoucherCancellationPolicy>
						<LH3>{strings.VOUCHER.CANCELLATION_POLICY}</LH3>
						<p>{cancellationPolicy}</p>
					</VoucherCancellationPolicy>
				</div>
			</Conditional>
			<VoucherHelpSection>
				<hr />
				<LH3>{strings.VOUCHER.NEED_HELP}</LH3>
				<LP className='help-section-paragraph'>
					{strings.VOUCHER.VISIT_HELP_PAGE}
				</LP>
				<div className='help-page-link'>
					<a
						href={`${getBaseUrl()}/help/`}
						target='_blank'
						rel='noreferrer'
					>
						{`${getBaseUrl()}/help`}
					</a>
				</div>
				<LP className='help-section-paragraph'>
					{strings.VOUCHER.URGENT_CALLS}
				</LP>

				<HelpNumbers
					experienceCountry={experienceCountry}
					cardCountry={cardCountry}
				/>
			</VoucherHelpSection>
			<hr />

			<Conditional if={isDisneyVoucher && multiplePage}>
				<DisneyVoucherDetails
					bookingPurchaseDate={
						bookingCreationDate
							? dayjs(bookingCreationDate).format('MMM DD, YYYY')
							: undefined
					}
					ticket={ticketType}
				/>
			</Conditional>
		</VoucherContainer>
	);
};

export default VoucherBody;
