import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import dayjs from 'dayjs';

import { getHideProtectedTicket } from '@headout/aqua';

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

import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import {
	checkIfWalletTypeTickets,
	getIsDurationFixed,
	getPaxDetailString,
	getSeatmapDetailString,
	getTicket,
	getValidity,
	timeConversion,
} from 'Utils/voucherUtils';

import { strings } from 'Constants/strings';

import type { TVoucherData } from './interface';
import {
	ETourType,
	TicketRedemptionMethods,
	TicketVisibilityOverride,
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
	const isDesktop = PlatformUtils.isDesktop();
	const [isFooterOpen, setIsFooterOpen] = useState<boolean>(true);

	const {
		calloutInstructionsHtml,
		extraInformationHtml,
		bookingID,
		bookingCreationDate,
		customerName,
		paxDetails,
		comboProduct,
		tour,
		tourDuration,
		tourStartTime,
		tourEndTime,
		tourInventoryType,
		tourType,
		partnerReferenceNumber,
		validity,
		tourDate,
		seatmapDetails,
		vendor,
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
		bookingInsurance,
	} = bookingDetails;
	const {
		parentTourGroupName,
		tourGroupName,
		tourName,
		meetingPointAddress,
		meetingPointLongitude,
		meetingPointLatitude,
		tourProperties,
		tourPropertiesV2,
	} = tour || {};
	const {
		name: vendorName,
		imageUrl: vendorImage,
		vendorContactInfo,
	} = vendor || {};
	const escortedEntry =
		ticketRedemptionMethod === TicketRedemptionMethods.ESCORTED_ENTRY;
	const exchangeForTicket =
		ticketRedemptionMethod === TicketRedemptionMethods.EXCHANGE_FOR_TICKET;
	const { ticketType, multipleTickets } = getTicket(tickets);
	const isWalletTypeTickets = checkIfWalletTypeTickets(tickets);
	const hideAttachments: boolean =
		isWalletTypeTickets ||
		calloutVisibilityOverride === TicketVisibilityOverride.HIDE ||
		slotSubmissionLink?.length > 0 ||
		!tickets ||
		tickets?.length < 1;
	const experienceCountry: string = experience;
	const cardCountry: string = card;
	const cancellationPolicy: string = cancellation;
	const isDurationFixed = getIsDurationFixed(tourInventoryType);
	const isDisneyVoucher = metaData?.isDisneyVoucher ?? false;
	const isChristmasRockettesVoucher =
		metaData?.isChristmasRockettesVoucher ?? false;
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

	const bookingStartTime = dayjs(`${tourDate} ${tourStartTime}`);
	const {
		toHide: hideProtectedTicket,
		protectedUntil: hideUntilProtectedTicket,
	} = getHideProtectedTicket(bookingStartTime, bookingInsurance as any) || {};

	return (
		<VoucherContainer data-testid='qaid-voucher-container'>
			<VoucherLogoContainer data-testid='qaid-voucher-logo-container'>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
				<Logo clickUrl={'/'} data-testid='qaid-headout-logo' />
			</VoucherLogoContainer>

			<Conditional if={isDummy}>
				<CalloutBanner
					type={CalloutBannerTypes.isDummy}
					data-testid='qaid-callout-banner'
				/>
			</Conditional>

			<Conditional if={multiplePage}>
				<PageIndicator data-testid='qaid-page-indicator'>
					<Image
						width={12}
						height={14}
						alt='Ticket Icon'
						src='https://cdn-imgix-open.headout.com/voucher/ticketIcon.svg'
						data-testid='qaid-ticket-icon'
					/>
					<p className='page-count' data-testid='qaid-page-count'>
						{strings.formatString(
							strings.VOUCHER.TICKET_PAX_COUNT,
							currentPage ?? 1,
							pages ?? 1,
						)}
					</p>
				</PageIndicator>
			</Conditional>
			<VoucherHeaderContainer data-testid='qaid-voucher-header-container'>
				<div>
					<LH3 testId='qaid-disney-booking-id'>
						{isDisneyVoucher
							? `${metaData.disneyBookingId}`
							: `${strings.VOUCHER.BOOKING_ID} ${bookingID}`}
					</LH3>
					<h2 data-testid='qaid-tour-group-heading'>
						{tourGroupHeadingDisplay}
					</h2>
					<p className='tour-name' data-testid='qaid-tour-name'>
						{tourName}
					</p>
				</div>

				<Conditional if={vendorImage}>
					<VendorImage data-testid='qaid-vendor-image'>
						<Image
							width={isDesktop ? 125 : 70}
							height={isDesktop ? 75 : 40}
							alt='tmp'
							src={vendorImage}
							data-testid='qaid-image'
						/>
					</VendorImage>
				</Conditional>
			</VoucherHeaderContainer>
			<VoucherTicketContainer
				data-testid='qaid-voucher-ticket-container'
				$hideProtected={hideProtectedTicket}
			>
				<Conditional
					if={
						calloutVisibilityOverride !==
						TicketVisibilityOverride.HIDE
					}
				>
					<hr />
				</Conditional>
				<Conditional if={!!calloutInstructionsHtml}>
					<CalloutBanner
						type={CalloutBannerTypes.isHTMLBasedContent}
						htmlContent={calloutInstructionsHtml}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional if={!hideAttachments}>
					<div
						className='voucher-ticket-header'
						data-testid='qaid-voucher-ticket-header'
					>
						<LH2 testId='qaid-voucher-ticket-heading'>
							{getVoucherTicketHeading()}
						</LH2>
						<Conditional if={multipleTickets}>
							<LP
								className='ticket-subheading'
								data-testid='qaid-ticket-subheading'
							>
								{strings.VOUCHER.DOWNLOAD_AND_SHOW}
							</LP>
						</Conditional>

						<Conditional
							if={
								ticketType.pdf?.length >= 1 &&
								!multipleTickets &&
								!isChristmasRockettesVoucher
							}
						>
							<LP
								className='ticket-subheading'
								data-testid='qaid-ticket-subheading'
							>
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
					<CalloutBanner
						type={CalloutBannerTypes.isEscortedEntry}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional if={exchangeForTicket}>
					<CalloutBanner
						type={CalloutBannerTypes.isTicketExchange}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional if={slotSubmissionLink}>
					<CalloutBanner
						type={CalloutBannerTypes.isPseudoOpenDated}
						availableSlotsLink={availableSlotsLink}
						bookingAdvanceHour={bookingAdvanceHour}
						slotSubmissionLink={slotSubmissionLink}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional if={!hideAttachments}>
					<TicketSection
						hideProtectedTicket={hideProtectedTicket}
						hideUntilProtectedTicket={hideUntilProtectedTicket}
						ticketType={ticketType}
						multipleTickets={multipleTickets}
						isDummy={isDummy}
						isDisneyVoucher={isDisneyVoucher}
						tourType={tourType}
						isChristmasRockettesVoucher={
							isChristmasRockettesVoucher
						}
					/>
					<hr />
				</Conditional>
			</VoucherTicketContainer>
			<VoucherPaxDetails data-testid='qaid-voucher-pax-details'>
				<LH2 testId='qaid-booking-details-heading'>
					{strings.VOUCHER.BOOKING_DETAILS}
				</LH2>
				<VoucherGridDetails
					customerName={customerName}
					pickupLocation={pickupLocation}
					meetingPointAddress={meetingPointAddress}
					meetingPointLongitude={meetingPointLongitude}
					meetingPointLatitude={meetingPointLatitude}
					guidedTourLanguageCode={
						tourPropertiesV2?.LANGUAGE_CODE?.length
							? tourPropertiesV2?.LANGUAGE_CODE
							: tourProperties?.LANGUAGE_CODE
					}
					inventoryType={tourInventoryType}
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
							  `1 ${paxDetails[currentPage - 1]?.displayName}`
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
						data-testid='qaid-voucher-footer-section'
					>
						<summary
							className='flex-row'
							data-testid='qaid-summary'
						>
							<LH1 data-testid='qaid-important-instructions-heading'>
								{strings.VOUCHER.IMPORTANT_INSTRUCTIONS}
							</LH1>
							<div
								className={`arrow-icon ${
									isFooterOpen ? 'rotate' : ''
								}`}
								data-testid='qaid-arrow-icon'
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
						<div
							className='redemption-instruction'
							data-testid='qaid-redemption-instruction'
						>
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
					<VoucherCancellationPolicy data-testid='qaid-voucher-cancellation-policy'>
						<LH3>{strings.VOUCHER.CANCELLATION_POLICY}</LH3>
						<p>{cancellationPolicy}</p>
					</VoucherCancellationPolicy>
				</div>
			</Conditional>
			<VoucherHelpSection data-testid='qaid-voucher-help-section'>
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
						data-testid='qaid-help-page-link'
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
