import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import dayjs from 'dayjs';

import type { IRedemptionInstruction } from '@headout/aqua';
import {
	getHideProtectedTicket,
	RedemptionGeneralInstructions,
	RedemptionLocation,
	RedemptionPolicies,
	RedemptionTypeCalloutBanner,
} from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Logo from 'Containers/common/logo';

import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import DisneyVoucherDetails from 'Components/common/disneyVoucher/disneyVoucherDetails';
import HelpNumbers from 'Components/common/helpNumbers/helpNumbers';
import { NewLH1 } from 'Components/common/localizedTags/localizedHeading1';
import { NewLH2 } from 'Components/common/localizedTags/localizedHeading2';
import { NewLH3 } from 'Components/common/localizedTags/localizedHeading3';
import { NewLP } from 'Components/common/localizedTags/localizedParagraph';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';
import TicketSection from 'Components/common/ticketSection/ticketSection';
import VoucherGridDetails, {
	VoucherPartnerDetailsGrid,
} from 'Components/common/voucherGrid/voucherGridDetails';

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

import { ImageViewer } from './imageViewer';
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
	VoucherPartnerDetails,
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
	const [isRedemptionInstructionOpen, setIsRedemptionInstructionOpen] =
		useState<boolean>(true);
	const [isGeneralInstructionOpen, setIsGeneralInstructionOpen] =
		useState<boolean>(true);
	const [isPoliciesOpen, setIsPoliciesOpen] = useState<boolean>(true);

	const {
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
		calloutInstructionsHtml,
		ticketRedemptionMethod,
		cancellationPolicy,
		experienceCountry: experience,
		cardCountry: card,
		redemptionInstructionV2,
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
		deliveryType,
		bookingInsurance,
	} = bookingDetails;
	const {
		parentTourGroupName,
		tourGroupName,
		tourName,
		meetingPointAddress,
		meetingPointLongitude,
		meetingPointLatitude,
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

	const ticketRedemptionType =
		redemptionInstructionV2?.instructions?.redemptionType;

	const { ticketType, multipleTickets } = getTicket(tickets);
	const isWalletTypeTickets = checkIfWalletTypeTickets(tickets);
	const hideCallout =
		calloutVisibilityOverride === TicketVisibilityOverride.HIDE;
	const hideAttachments: boolean =
		isWalletTypeTickets ||
		calloutVisibilityOverride === TicketVisibilityOverride.HIDE ||
		slotSubmissionLink?.length > 0 ||
		!tickets ||
		tickets?.length < 1;
	const experienceCountry: string = experience;
	const cardCountry: string = card;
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
	const hasStructuredRedemptionInstruction = !!redemptionInstructionV2;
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
	const guidedTourPropertyObj = tourPropertiesV2?.find(
		property => property.type === 'LANGUAGE_CODE',
	);
	const {
		value: filterPropertyValues = undefined,
		type: filterType = strings.OPTION,
	} =
		!guidedTourPropertyObj &&
		tourPropertiesV2 &&
		tourPropertiesV2?.length > 0
			? tourPropertiesV2[0].localisedContent
			: {};
	const guidedTourPropertyValues = guidedTourPropertyObj
		? guidedTourPropertyObj.localisedContent.value
		: undefined;

	const showGeneralInstructions = useMemo(() => {
		return (
			redemptionInstructionV2?.instructions?.hasLateArrivalPolicy ||
			redemptionInstructionV2?.instructions?.photoIdRequired ||
			redemptionInstructionV2?.instructions?.reportingTime?.some(
				reportingTime => reportingTime?.value,
			)
		);
	}, [redemptionInstructionV2]);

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
					<NewLH3
						testId='qaid-disney-booking-id'
						textStyle={'Semantics/Tags/Hairline-Regular'}
						className={css({ fontSize: '12px' })}
					>
						{isDisneyVoucher
							? `${metaData.disneyBookingId}`
							: `${strings.VOUCHER.BOOKING_ID} ${bookingID}`}
					</NewLH3>
					<NewLH2
						data-testid='qaid-tour-group-heading'
						textStyle='Semantics/Subheading/Large'
						color='semantic.text.grey.1'
						className={css({ fontSize: '16px' })}
					>
						{tourGroupHeadingDisplay}
					</NewLH2>
					<Text
						mt='space.4'
						textStyle={'Semantics/Para/Regular'}
						color='semantic.text.grey.2'
						data-testid='qaid-tour-name'
						className={cx('tour-name', css({ fontSize: '14px' }))}
					>
						{tourName}
					</Text>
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
			<VoucherPaxDetails data-testid='qaid-voucher-pax-details'>
				<hr className='my-24' />
				<Conditional if={!!calloutInstructionsHtml && !hideCallout}>
					<CalloutBanner
						type={CalloutBannerTypes.isHTMLBasedContent}
						htmlContent={calloutInstructionsHtml}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>
				<NewLH2
					testId='qaid-booking-details-heading'
					textStyle='Semantics/Heading/Medium'
					color='semantic.text.grey.1'
				>
					{strings.VOUCHER.BOOKING_DETAILS}
				</NewLH2>
				<VoucherGridDetails
					customerName={customerName}
					pickupLocation={pickupLocation}
					meetingPointAddress={meetingPointAddress}
					meetingPointLongitude={meetingPointLongitude}
					meetingPointLatitude={meetingPointLatitude}
					guidedTourLanguageCode={guidedTourPropertyValues}
					filterValues={filterPropertyValues}
					filterType={filterType}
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
					validity={getValidity(validity, language)}
					tourDate={
						tourDate
							? dayjs(tourDate).format('MMM DD, YYYY')
							: undefined
					}
					isOpenDated={isOpenDated}
					seatmapDetails={getSeatmapDetailString(seatmapDetails)}
					paxPrice={shouldShowPaxPrice ? paxSellingPrice : null}
					paxString={
						multiplePage
							? paxIndividualDetails?.paxString ??
							  `1 ${paxDetails[currentPage - 1]?.displayName}`
							: getPaxDetailString(paxDetails)
					}
					hasStructuredRedemptionInstruction={
						hasStructuredRedemptionInstruction
					}
				/>
			</VoucherPaxDetails>

			<VoucherTicketContainer
				data-testid='qaid-voucher-ticket-container'
				$hideProtected={hideProtectedTicket}
			>
				<Conditional if={!hideAttachments}>
					<div
						className='voucher-ticket-header'
						data-testid='qaid-voucher-ticket-header'
					>
						<hr />
						<NewLH2
							testId='qaid-voucher-ticket-heading'
							textStyle='Semantics/Heading/Medium'
							color='semantic.text.grey.1'
						>
							{getVoucherTicketHeading()}
						</NewLH2>
						<Conditional if={multipleTickets}>
							<NewLP
								className='ticket-subheading'
								data-testid='qaid-ticket-subheading'
							>
								{strings.VOUCHER.DOWNLOAD_AND_SHOW}
							</NewLP>
						</Conditional>

						<Conditional
							if={
								ticketType.pdf?.length >= 1 &&
								!multipleTickets &&
								!isChristmasRockettesVoucher
							}
						>
							<NewLP
								className='ticket-subheading'
								data-testid='qaid-ticket-subheading'
							>
								{tourType === ETourType.AIRPORT_TRANSFER
									? strings.VOUCHER
											.ACCESS_DRIVER_AND_RIDE_DETAILS
									: strings.VOUCHER
											.DOWNLOAD_AND_SHOW_PARAGRAPH}
							</NewLP>
						</Conditional>
					</div>
				</Conditional>

				<Conditional
					if={
						!hideCallout &&
						!calloutInstructionsHtml &&
						!ticketRedemptionType &&
						escortedEntry
					}
				>
					<CalloutBanner
						type={CalloutBannerTypes.isEscortedEntry}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional
					if={
						!hideCallout &&
						!calloutInstructionsHtml &&
						!ticketRedemptionType &&
						!escortedEntry &&
						exchangeForTicket
					}
				>
					<CalloutBanner
						type={CalloutBannerTypes.isTicketExchange}
						data-testid='qaid-callout-banner'
					/>
				</Conditional>

				<Conditional
					if={
						!hideCallout &&
						!!ticketRedemptionType &&
						!pickupLocation &&
						!(
							ticketRedemptionType === 'HOSTED' ||
							ticketRedemptionType === 'GUIDED_TOUR' ||
							// hide the callout if there are no attachments when redemption type is SCAN
							(ticketRedemptionType === 'SCAN' && hideAttachments)
						)
					}
				>
					<Box
						mt={hideAttachments ? '24px' : '20px'}
						mb={hideAttachments ? '0' : '20px'}
					>
						{ticketRedemptionType ? (
							<RedemptionTypeCalloutBanner
								redemptionType={ticketRedemptionType}
								data-testid='qaid-callout-banner'
								ticketDeliveryType={deliveryType}
							/>
						) : null}
					</Box>
				</Conditional>

				<Conditional if={!hideCallout && slotSubmissionLink}>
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
						ticketType={ticketType}
						multipleTickets={multipleTickets}
						isDummy={isDummy}
						isDisneyVoucher={isDisneyVoucher}
						tourType={tourType}
						isChristmasRockettesVoucher={
							isChristmasRockettesVoucher
						}
						hideProtectedTicket={hideProtectedTicket}
						hideUntilProtectedTicket={hideUntilProtectedTicket}
					/>
				</Conditional>
			</VoucherTicketContainer>
			<Conditional
				if={extraInformationHtml && !hasStructuredRedemptionInstruction}
			>
				<div>
					<hr className='my-24' />
					<VoucherFooterSection
						onClick={() =>
							setIsRedemptionInstructionOpen(prev => !prev)
						}
						open
						data-testid='qaid-voucher-footer-section'
					>
						<summary
							className='flex-row'
							data-testid='qaid-summary'
						>
							<NewLH1
								data-testid='qaid-important-instructions-heading'
								textStyle='Semantics/Heading/Medium'
								color='semantic.text.grey.1'
								mb={'space.8'}
							>
								{strings.VOUCHER.IMPORTANT_INSTRUCTIONS}
							</NewLH1>
							<div
								className={`arrow-icon ${
									isRedemptionInstructionOpen ? 'rotate' : ''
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

			<Conditional
				if={
					hasStructuredRedemptionInstruction &&
					showGeneralInstructions
				}
			>
				<div>
					<hr className='my-24' />
					<VoucherFooterSection
						onClick={() =>
							setIsGeneralInstructionOpen(prev => !prev)
						}
						open
						data-testid='qaid-voucher-footer-section'
					>
						<summary
							className='flex-row mb-20'
							data-testid='qaid-general-instructions-summary'
						>
							<div>
								<NewLH1
									data-testid='qaid-general-instructions-heading'
									textStyle='Semantics/Heading/Medium'
									color='semantic.text.grey.1'
								>
									{strings.MTICKETS.GENERAL_INSTRUCTIONS}
								</NewLH1>
							</div>
							<div
								className={`arrow-icon ${
									isGeneralInstructionOpen ? 'rotate' : ''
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
							data-testid='qaid-redemption-general-instructions'
						>
							{redemptionInstructionV2?.instructions ? (
								<RedemptionGeneralInstructions
									{...redemptionInstructionV2.instructions}
								/>
							) : null}
						</div>
					</VoucherFooterSection>
				</div>
			</Conditional>

			{/* Hide this `Where to Go?` when pickup location is present  */}
			<Conditional
				if={hasStructuredRedemptionInstruction && !pickupLocation}
			>
				<div>
					<hr className='my-24' />
					<VoucherFooterSection
						onClick={() =>
							setIsRedemptionInstructionOpen(prev => !prev)
						}
						open
						data-testid='qaid-voucher-footer-section'
					>
						<summary
							className='flex-row'
							data-testid='qaid-location-summary'
						>
							<div>
								<NewLH1
									data-testid='qaid-important-location-heading'
									textStyle='Semantics/Heading/Medium'
									color='semantic.text.grey.1'
								>
									{strings.MTICKETS.LOCATION_TITLE}
								</NewLH1>
							</div>
							<div
								className={`arrow-icon ${
									isRedemptionInstructionOpen ? 'rotate' : ''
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
							className='mt-8'
							data-testid='qaid-redemption-location'
						>
							<RedemptionLocation
								addresses={
									redemptionInstructionV2?.optionAddress as IRedemptionInstruction['optionAddress']
								}
								isHostedRedemptionType={
									!hideCallout &&
									ticketRedemptionType === 'HOSTED'
								}
								ImageViewer={ImageViewer}
								ticketDeliveryType={deliveryType}
							/>
						</div>
					</VoucherFooterSection>
				</div>
			</Conditional>

			<Conditional
				if={hasStructuredRedemptionInstruction && cancellationPolicy}
			>
				<div>
					<hr className='my-24' />
					<VoucherFooterSection
						onClick={() => setIsPoliciesOpen(prev => !prev)}
						open
						data-testid='qaid-voucher-footer-section'
					>
						<summary
							className='flex-row mb-20'
							data-testid='qaid-summary'
						>
							<div>
								<NewLH1
									data-testid='qaid-policies-heading'
									textStyle='Semantics/Heading/Medium'
									color='semantic.text.grey.1'
								>
									{strings.MTICKETS.POLICIES}
								</NewLH1>
							</div>
							<div
								className={`arrow-icon ${
									isPoliciesOpen ? 'rotate' : ''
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
							data-testid='qaid-policies'
						>
							<RedemptionPolicies
								cancellationPolicy={cancellationPolicy}
							/>
						</div>
					</VoucherFooterSection>
				</div>
			</Conditional>

			<Conditional
				if={!hasStructuredRedemptionInstruction && cancellationPolicy}
			>
				<div>
					<hr className='my-24' />
					<VoucherCancellationPolicy data-testid='qaid-voucher-cancellation-policy'>
						<NewLH3
							textStyle='Semantics/Heading/Medium'
							color='semantic.text.grey.1'
						>
							{strings.VOUCHER.CANCELLATION_POLICY}
						</NewLH3>
						<Text
							className={cx(
								'description',
								css({ fontSize: '14px' }),
							)}
							textStyle={'Semantics/Para/Regular'}
						>
							{cancellationPolicy}
						</Text>
					</VoucherCancellationPolicy>
				</div>
			</Conditional>

			<Conditional if={vendorName}>
				<div>
					<hr className='my-24' />
					<VoucherPartnerDetails data-testid='qaid-voucher-partners-details'>
						<NewLH3
							textStyle='Semantics/Heading/Medium'
							color='semantic.text.grey.1'
						>
							{strings.MTICKETS.PARTNER_DETAILS}
						</NewLH3>
						<VoucherPartnerDetailsGrid
							partnerReferenceNumber={partnerReferenceNumber}
							vendorName={vendorName}
							vendorContactInfo={vendorContactInfo}
						/>
					</VoucherPartnerDetails>
				</div>
			</Conditional>

			<VoucherHelpSection data-testid='qaid-voucher-help-section'>
				<hr className='my-24' />
				<NewLH3
					textStyle='Semantics/Heading/Medium'
					color='semantic.text.grey.1'
				>
					{strings.VOUCHER.NEED_HELP}
				</NewLH3>
				<NewLP
					className={cx(
						'help-section-paragraph',
						css({ fontSize: '14px' }),
					)}
					textStyle={'Semantics/UI Label/Regular'}
					color={'semantic.text.grey.3'}
				>
					{strings.VOUCHER.VISIT_HELP_PAGE}
				</NewLP>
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
				<NewLP
					className={cx(
						'help-section-paragraph',
						css({ fontSize: '14px' }),
					)}
					textStyle={'Semantics/UI Label/Regular'}
					color={'semantic.text.grey.3'}
				>
					{strings.VOUCHER.URGENT_CALLS}
				</NewLP>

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
