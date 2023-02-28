import React, { useState } from 'react';
import Image from 'next/image';
import dayjs from 'dayjs';
import VoucherGridDetails from '../elements/voucherGridDetails';
import TicketSection from '../elements/ticketSection';
import Logo from 'Containers/common/logo';
import RedemptionInstruction from '../elements/redemptionInstruction';
import Conditional from 'Components/common/conditional';
import {
	getPaxDetailString,
	getSeatmapDetailString,
	getTicket,
	TicketRedemptionMethods,
	TicketVisibilityOverride,
	timeConversion,
	getIsDurationFixed,
} from 'Utils/vouchers/voucherUtils';
import HelpNumbers from '../elements/helpNumbers';
import { getBaseUrl } from 'Utils/urlUtils';
import {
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
import { strings } from 'Constants/strings';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import CalloutBanner from '../elements/calloutBanner';

const VoucherBody = ({ bookingDetails, isDummy }) => {
	const [isFooterOpen, setIsFooterOpen] = useState<boolean>(true);

	const {
		extraInformationHtml,
		bookingID,
		customerName,
		paxDetails,
		tour: {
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
		isWanderfestBooking,
		slotSubmissionLink,
		availableSlotsLink,
		bookingAdvanceHour,
	} = bookingDetails;

	const escortedEntry: boolean =
		ticketRedemptionMethod === TicketRedemptionMethods.ESCORTED_ENTRY;
	const { ticketType, multipleTickets } = getTicket(tickets);
	const hideAttachments: boolean =
		calloutVisibilityOverride === TicketVisibilityOverride.HIDE ||
		escortedEntry ||
		slotSubmissionLink ||
		!tickets ||
		tickets?.length < 1;
	const experienceCountry: string = experience;
	const cardCountry: string = card;
	const cancellationPolicy: string = cancellation;
	const isDurationFixed = getIsDurationFixed(tourInventoryType);

	return (
		<VoucherContainer>
			<VoucherLogoContainer>
				<Logo clickUrl={'/'} />
			</VoucherLogoContainer>
			<Conditional if={isDummy}>
				<CalloutBanner type='isDummy' />
			</Conditional>
			<VoucherHeaderContainer>
				<div>
					<LH3>
						{strings.VOUCHER_BOOKING_ID} {bookingID}
					</LH3>
					<h2>{tourGroupName}</h2>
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
						<LH2>
							{multipleTickets || ticketType.pdf?.length >= 1
								? strings.VOUCHER_YOUR_TICKET
								: ticketType.text?.length >= 1
								? strings.VOUCHER_CONFIRMATION_NUMBER
								: strings.VOUCHER_SCAN_TICKETS}
						</LH2>
						<Conditional if={multipleTickets}>
							<LP className='ticket-subheading'>
								{strings.VOUCHER_DOWNLOAD_AND_SHOW}
							</LP>
						</Conditional>
						<Conditional
							if={ticketType.pdf?.length >= 1 && !multipleTickets}
						>
							<LP className='ticket-subheading'>
								{strings.VOUCHER_DOWNLOAD_AND_SHOW_PARAGRAPH}
							</LP>
						</Conditional>
					</div>
				</Conditional>

				<Conditional if={escortedEntry}>
					<CalloutBanner type='isEscortedEntry' />
				</Conditional>
				<Conditional if={isWanderfestBooking && slotSubmissionLink}>
					<CalloutBanner
						type='isWanderfestBooking'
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
					/>
					<hr />
				</Conditional>
			</VoucherTicketContainer>
			<VoucherPaxDetails>
				<LH2>{strings.VOUCHER_BOOKING_DETAILS}</LH2>
				<VoucherGridDetails
					customerName={customerName}
					meetingPointAddress={meetingPointAddress}
					meetingPointLongitude={meetingPointLongitude}
					meetingPointLatitude={meetingPointLatitude}
					tourDuration={
						tourDuration && isDurationFixed
							? timeConversion(tourDuration)
							: undefined
					}
					tourStartTime={
						tourStartTime
							? dayjs(`${tourDate} ${tourStartTime}`).format(
									'hh:mm A',
							  )
							: undefined
					}
					tourEndTime={
						tourEndTime
							? dayjs(`${tourDate} ${tourEndTime}`).format(
									'hh:mm A',
							  )
							: undefined
					}
					partnerReferenceNumber={partnerReferenceNumber}
					validity={
						validity
							? dayjs(validity).format('MMM DD, YYYY')
							: undefined
					}
					tourDate={
						tourDate
							? dayjs(tourDate).format('MMM DD, YYYY')
							: undefined
					}
					isOpenDated={isOpenDated}
					seatmapDetails={getSeatmapDetailString(seatmapDetails)}
					vendorName={vendorName}
					vendorContactInfo={vendorContactInfo}
					paxString={getPaxDetailString(paxDetails)}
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
							<LH1>{strings.VOUCHER_IMPORTANT_INSTRUCTIONS}</LH1>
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
						<LH3>{strings.VOUCHER_CANCELATION_POLICY}</LH3>
						<p>{cancellationPolicy}</p>
					</VoucherCancellationPolicy>
				</div>
			</Conditional>
			<VoucherHelpSection>
				<hr />
				<LH3>{strings.VOUCHER_NEED_HELP}</LH3>
				<LP className='helpSectionP'>
					{strings.VOUCHER_VISIT_HELP_PAGE}
				</LP>
				<div className='help-page-link'>
					<a
						href={`${getBaseUrl()}/help`}
						target='_blank'
						rel='noreferrer'
					>
						{`${getBaseUrl()}/help`}
					</a>
				</div>
				<LP className='helpSectionP'>{strings.VOUCHER_URGENT_CALLS}</LP>

				<HelpNumbers
					experienceCountry={experienceCountry}
					cardCountry={cardCountry}
				/>
			</VoucherHelpSection>
			<hr />
		</VoucherContainer>
	);
};

export default VoucherBody;
