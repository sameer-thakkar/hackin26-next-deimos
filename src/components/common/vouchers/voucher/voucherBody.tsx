import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';

import type { IRedemptionInstruction } from '@headout/aqua';
import {
	checkIfTicketRequiresUnlocking,
	getHideProtectedTicket,
	getImportantInformation,
	getPickupTimeDisplay,
	RedemptionGeneralInstructions,
	RedemptionLocation,
	RedemptionPolicies,
	RedemptionTypeCalloutBanner,
	TicketRedemptionType,
} from '@headout/aqua';
import { Box, Button, Text } from '@headout/eevee';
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

import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import {
	checkIfWalletTypeTickets,
	getIsDurationFixed,
	getPaxDetailString,
	getSeatmapDescriptionInfo,
	getSeatmapDetailString,
	getTicket,
	getValidity,
	timeConversion,
} from 'Utils/voucherUtils';

import { POMPEII_CHECK_IN_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { DexVoucherPageInsert } from '../dexVoucherPageInsert/dexVoucherPageInsert';

import { AdditionalInformation } from './AdditionalInformation';
import { ImageViewer } from './imageViewer';
import type { MVoucher, TVoucherData } from './interface';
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
	VoucherHeaderContainer,
	VoucherHelpSection,
	VoucherLogoContainer,
	VoucherPartnerDetails,
	VoucherPaxDetails,
	VoucherTicketContainer,
} from './styles';
import VoucherSection from './voucherSection';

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
	const router = useRouter();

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
		additionalInfo,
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
		voucherVisibility,
		locationDetails,
		redemptionInstructionV2,
		bnpl,
		secureItineraryID,
	} = bookingDetails;
	const {
		parentTourGroupName,
		tourGroupName,
		tourName,
		meetingPointAddress,
		meetingPointLongitude,
		meetingPointLatitude,
		tourPropertiesV2,
		tourId,
	} = tour || {};
	const {
		name: vendorName,
		imageUrl: vendorImage,
		vendorContactInfo,
		vendorId,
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
	const isPompeiiCheckInApplicable =
		metaData?.isPompeiiCheckInApplicable ?? false;

	const dexRedemptionDetail = metaData?.dexRedemptionDetail;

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
	const doesTicketRequireUnlocking = checkIfTicketRequiresUnlocking(
		tourId,
		vendorId,
	);

	const getVoucherTicketHeading = (
		doesTicketRequireUnlocking: boolean,
	): string => {
		switch (true) {
			case tourType === ETourType.AIRPORT_TRANSFER:
				return strings.VOUCHER.TRACKING_LINK;
			case doesTicketRequireUnlocking:
				return strings.VOUCHER.START_REGISTRATION;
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
		// @ts-ignore-next-line. To be fixed by the code owner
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

	const bookingStartTime = dayjs(`${tourDate} ${tourStartTime}`);
	const isCheckInApplicable =
		tourDate && dayjs(tourDate).isSame(dayjs(), 'day');
	const {
		toHide: hideProtectedTicket,
		protectedUntil: hideUntilProtectedTicket,
	} =
		getHideProtectedTicket({
			voucherVisibility,
			lang: language,
			date: bookingStartTime,
			bookingInsurance,
		}) || {};

	const seatsDescriptionInfo: Array<MVoucher.ISeatDescription> =
		getSeatmapDescriptionInfo(seatmapDetails);

	const pickupDetailsTimeDisplay = getPickupTimeDisplay(
		locationDetails,
		language,
	);

	const pickupDetailsImportantNotes =
		getImportantInformation(locationDetails);

	const showGeneralInstructions = useMemo(() => {
		return (
			redemptionInstructionV2?.instructions?.hasLateArrivalPolicy ||
			redemptionInstructionV2?.instructions?.photoIdRequired ||
			redemptionInstructionV2?.instructions?.reportingTime?.some(
				reportingTime => reportingTime?.value,
			) ||
			pickupDetailsTimeDisplay ||
			pickupDetailsImportantNotes?.length
		);
	}, [redemptionInstructionV2, locationDetails, language]);
	const isEligibleForPayNow = bnpl?.isEligibleForPayNow;
	const isScheduleChargeInProgress = bnpl?.isScheduledChargeInProgress;
	const [chargeDate, chargeTime] =
		bnpl?.scheduledCharge?.timestampLocal?.timestamp?.split('T') ?? [];

	const bnplChargeDate = getHumanReadableDate(chargeDate, language);
	const bnplChargeTime = getHumanReadableTime(chargeTime, language);
	const bnplChargeDeadline = bnpl?.chargeDeadline?.timestampLocal?.timestamp;
	const bnplChargeDeadlineDate = getHumanReadableDate(
		bnplChargeDeadline ?? '',
		language,
	);
	const bnplChargeDeadlineTime = getHumanReadableTime(
		bnplChargeDeadline,
		language,
	);
	const bnplDisplayPrice = formatPrice(bnpl?.amount?.value as number, {
		code: bnpl?.amount?.currencyCode as string,
		precision: 2,
		currencyName: bnpl?.amount?.currencyCode as string,
		symbol: bnpl?.amount?.currencyCode as string,
		localSymbol: bnpl?.amount?.currencyLocalSymbol as string,
		currency: bnpl?.amount?.currencyCode as string,
	});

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
						textStyle={'tags.hairlineRegular'}
						className={css({ fontSize: '12px' })}
					>
						{isDisneyVoucher
							? `${metaData.disneyBookingId}`
							: `${strings.VOUCHER.BOOKING_ID} ${bookingID}`}
					</NewLH3>
					<NewLH2
						data-testid='qaid-tour-group-heading'
						textStyle='subheading.large'
						color='semantic.text.grey.1'
						className={css({ fontSize: '16px' })}
					>
						{tourGroupHeadingDisplay}
					</NewLH2>
					<Conditional if={tourName && tourName?.length > 0}>
						<Text
							textStyle={'ui.label.medium'}
							color='semantic.text.grey.3'
							className={css({
								fontSize: '15px',
								display: 'inline',
							})}
						>
							{`${strings.VOUCHER.SELECTED_OPTION}: `}
							<Text
								data-testid='qaid-tour-name'
								className={css({
									fontWeight: '500',
									display: 'inline',
								})}
							>
								{tourName}
							</Text>
						</Text>
					</Conditional>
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
			<Conditional if={isEligibleForPayNow}>
				<hr />
				<Box
					display='flex'
					flexDirection='column'
					gap='space.8'
					className={css({
						'@media (max-width: 768px)': { gap: 'space.12' },
					})}
				>
					<Text
						textStyle='heading.regular'
						color='semantic.text.grey.1'
						className={css({
							fontSize: 'font.size.21',
						})}
					>
						{isScheduleChargeInProgress
							? strings.SCHEDULE_PAYMENT_FAILED
							: strings.PAYMENT_DUE}
					</Text>
					<Box
						display='flex'
						gap='100px'
						justifyContent='space-between'
					>
						<Box flex='1'>
							<Text
								textStyle='para.regular'
								color='semantic.text.grey.2'
								dangerouslySetInnerHTML={{
									__html:
										isScheduleChargeInProgress &&
										bnplChargeDeadline
											? strings.formatString(
													strings.SCHEDULE_PAYMENT_FAILED_DESCRIPTION,
													bnplChargeDeadlineDate ??
														'',
													bnplChargeDeadlineTime ??
														'',
											  )
											: strings.formatString(
													strings.VOUCHER_BNPL_PAY_NOW,
													bnplDisplayPrice ?? '',
													bnplChargeDate ?? '',
													bnplChargeTime ?? '',
											  ),
								}}
								className={css({
									'& .emphasis': {
										color: 'semantic.text.grey.2',
										textStyle: 'ui.label.regular.heavy',
									},
								})}
							/>
						</Box>
						<Conditional if={isDesktop}>
							<a
								href={`${
									typeof window !== 'undefined'
										? window.location.origin
										: ''
								}/${language?.toLowerCase()}/payment/${secureItineraryID}?source=voucher`}
								target='_self'
								className={css({
									textDecoration: 'none !important',
								})}
							>
								<Button
									primaryText={
										strings.RESERVE_NOW_PAY_LATER.PAY_NOW
									}
									variant='primary'
									size='small'
									as='button'
									width='fit-content'
									className={css({
										height: '36px',
										'@media (min-width: 768px)': {
											width: '86px',
										},
									})}
								/>
							</a>
						</Conditional>
					</Box>
					<Conditional if={!isDesktop}>
						<Button
							primaryText='Pay now'
							variant='primary'
							size='medium'
							as='button'
							onClick={() => {
								window.location.replace(
									`${
										window.location.origin
									}/${language.toLowerCase()}/payment/${secureItineraryID}?source=voucher`,
								);
							}}
						/>
					</Conditional>
				</Box>
			</Conditional>
			<VoucherPaxDetails
				data-testid='qaid-voucher-pax-details'
				className={css({ marginTop: '24px' })}
			>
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
					textStyle='heading.medium'
					color='semantic.text.grey.1'
				>
					{strings.VOUCHER.BOOKING_DETAILS}
				</NewLH2>
				<VoucherGridDetails
					locationDetails={locationDetails}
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
									'hh:mma',
							  )
							: undefined
					}
					tourEndTime={
						tourEndTime && !isDisneyVoucher
							? dayjs(`${tourDate} ${tourEndTime}`).format(
									'hh:mma',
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
					seatmapDetails={getSeatmapDetailString(
						seatmapDetails,
						tickets,
					)}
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
					pickupTimeDisplay={pickupDetailsTimeDisplay}
					pickupLocationImportantNotes={pickupDetailsImportantNotes}
				/>
			</VoucherPaxDetails>
			<Conditional if={isPompeiiCheckInApplicable}>
				<Button
					primaryText={strings.VOUCHER.CHECK_IN}
					disabled={!isCheckInApplicable}
					as='button'
					variant='primary'
					color={
						isCheckInApplicable
							? 'core.primary.white'
							: 'core.grey.600'
					}
					className={css({
						width: '100%',
						margin: '16px 0',
						background: isCheckInApplicable
							? 'core.primary.purps'
							: 'core.grey.300',
						borderColor: isCheckInApplicable
							? 'core.primary.purps'
							: 'core.grey.300 !important',
					})}
					onClick={() => {
						window.open(POMPEII_CHECK_IN_URL(bookingID), '_blank');
					}}
				/>
			</Conditional>
			<VoucherTicketContainer
				data-testid='qaid-voucher-ticket-container'
				$hideProtected={hideProtectedTicket}
			>
				{!hideAttachments && <hr />}
				<Conditional
					if={
						!hideCallout &&
						!!ticketRedemptionType &&
						!pickupLocation &&
						!(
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
								ticketDeliveryType={deliveryType}
								data-testid='qaid-callout-banner'
							/>
						) : null}
					</Box>
				</Conditional>
				<Conditional
					if={
						!hideCallout &&
						!calloutInstructionsHtml &&
						!ticketRedemptionType &&
						escortedEntry
					}
				>
					<Box
						mt={hideAttachments ? '24px' : '20px'}
						mb={hideAttachments ? '0' : '20px'}
					>
						<RedemptionTypeCalloutBanner
							redemptionType={TicketRedemptionType.HOSTED}
							ticketDeliveryType={deliveryType}
							data-testid='qaid-callout-banner'
						/>
					</Box>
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
					<Box
						mt={hideAttachments ? '24px' : '20px'}
						mb={hideAttachments ? '0' : '20px'}
					>
						<RedemptionTypeCalloutBanner
							redemptionType={TicketRedemptionType.EXCHANGE}
							ticketDeliveryType={deliveryType}
							data-testid='qaid-callout-banner'
						/>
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
					<div
						className='voucher-ticket-header'
						data-testid='qaid-voucher-ticket-header'
					>
						<NewLH2
							testId='qaid-voucher-ticket-heading'
							textStyle='heading.medium'
							color='semantic.text.grey.1'
						>
							{getVoucherTicketHeading(
								doesTicketRequireUnlocking,
							)}
						</NewLH2>
						<Conditional if={multipleTickets}>
							<NewLP
								className='ticket-subheading'
								data-testid='qaid-ticket-subheading'
							>
								{doesTicketRequireUnlocking
									? strings.VOUCHER.UNLOCK_TICKETS
									: strings.VOUCHER.DOWNLOAD_AND_SHOW}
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
									: doesTicketRequireUnlocking
									? strings.VOUCHER.UNLOCK_TICKETS
									: strings.VOUCHER
											.DOWNLOAD_AND_SHOW_PARAGRAPH}
							</NewLP>
						</Conditional>
					</div>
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
						doesTicketRequireUnlocking={doesTicketRequireUnlocking}
						hideProtectedTicket={hideProtectedTicket}
						hideUntilProtectedTicket={hideUntilProtectedTicket}
						isEligibleForPayNow={isEligibleForPayNow}
					/>
				</Conditional>
			</VoucherTicketContainer>

			<Conditional if={seatsDescriptionInfo?.length}>
				<div>
					<NewLH1
						textStyle='subheading.large'
						color='semantic.text.grey.1'
						style={{ marginTop: '24px', marginBottom: '12px' }}
					>
						{strings.SEATS_INFO}
					</NewLH1>
					{seatsDescriptionInfo?.map(
						(
							seatDetails: MVoucher.ISeatDescription,
							index: number,
						) => {
							const { seatInfo, seatDescription } =
								seatDetails || {};
							return (
								<NewLH2
									key={index}
									textStyle='ui.label.small'
									color='semantic.text.grey.2'
									style={{ marginBottom: '8px' }}
								>
									{seatInfo}: {seatDescription}
								</NewLH2>
							);
						},
					)}
				</div>
			</Conditional>

			<Conditional if={dexRedemptionDetail}>
				<DexVoucherPageInsert
					dexRedemptionDetail={dexRedemptionDetail!}
				/>
			</Conditional>

			<Conditional
				if={extraInformationHtml && !hasStructuredRedemptionInstruction}
			>
				<VoucherSection
					title={strings.VOUCHER.IMPORTANT_INSTRUCTIONS}
					headingTestId={'qaid-important-instructions-heading'}
					contentTestId={'qaid-redemption-instruction'}
				>
					<RedemptionInstruction data={extraInformationHtml} />
				</VoucherSection>
			</Conditional>

			<Conditional
				if={
					hasStructuredRedemptionInstruction &&
					showGeneralInstructions
				}
			>
				<VoucherSection
					title={strings.MTICKETS.GENERAL_INSTRUCTIONS}
					headingTestId={'qaid-general-instructions-heading'}
					contentTestId={'qaid-redemption-general-instructions'}
				>
					{redemptionInstructionV2?.instructions ||
					pickupDetailsTimeDisplay ||
					pickupDetailsImportantNotes?.length ? (
						<RedemptionGeneralInstructions
							pickupDetailsTimeDisplay={pickupDetailsTimeDisplay}
							pickupDetailsImportantNotes={
								pickupDetailsImportantNotes
							}
							locationDetails={locationDetails}
							{...redemptionInstructionV2?.instructions}
							redemptionType={
								redemptionInstructionV2?.instructions
									?.redemptionType as any
							}
						/>
					) : null}
				</VoucherSection>
			</Conditional>

			{/* Hide this `Where to Go?` when pickup location is present  */}
			<Conditional
				if={hasStructuredRedemptionInstruction && !pickupLocation}
			>
				<VoucherSection
					title={strings.MTICKETS.LOCATION_TITLE}
					headingTestId={'qaid-location-summary'}
					contentTestId={'qaid-redemption-location'}
				>
					<RedemptionLocation
						addresses={
							redemptionInstructionV2?.optionAddress as IRedemptionInstruction['optionAddress']
						}
						ImageViewer={ImageViewer}
						isHostedRedemptionType={
							!hideCallout && ticketRedemptionType === 'HOSTED'
						}
					/>
				</VoucherSection>
			</Conditional>

			<Conditional
				if={!!additionalInfo && hasStructuredRedemptionInstruction}
			>
				<VoucherSection
					title={strings.MTICKETS.ADDITIONAL_INFORMATION}
					headingTestId={'qaid-additiona-information-heading'}
					contentTestId={'qaid-additional-information'}
				>
					<AdditionalInformation
						additionalInformation={additionalInfo}
					/>
				</VoucherSection>
			</Conditional>

			<Conditional
				if={hasStructuredRedemptionInstruction && cancellationPolicy}
			>
				<VoucherSection
					title={strings.MTICKETS.POLICIES}
					headingTestId={'qaid-policies-heading'}
					contentTestId={'qaid-policies'}
				>
					<RedemptionPolicies
						cancellationPolicy={cancellationPolicy}
					/>
				</VoucherSection>
			</Conditional>

			<Conditional
				if={!hasStructuredRedemptionInstruction && cancellationPolicy}
			>
				<hr className='my-24' />
				<VoucherCancellationPolicy data-testid='qaid-voucher-cancellation-policy'>
					<NewLH3
						textStyle='heading.medium'
						color='semantic.text.grey.1'
					>
						{strings.VOUCHER.CANCELLATION_POLICY}
					</NewLH3>
					<Text
						className={cx('description', css({ fontSize: '14px' }))}
						textStyle={'para.regular'}
					>
						{cancellationPolicy}
					</Text>
				</VoucherCancellationPolicy>
			</Conditional>

			<Conditional if={vendorName}>
				<div>
					<hr className='my-24' />
					<VoucherPartnerDetails data-testid='qaid-voucher-partners-details'>
						<NewLH3
							textStyle='heading.medium'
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
				<NewLH3 textStyle='heading.medium' color='semantic.text.grey.1'>
					{strings.VOUCHER.NEED_HELP}
				</NewLH3>
				<NewLP
					className={cx(
						'help-section-paragraph',
						css({ fontSize: '14px' }),
					)}
					textStyle={'ui.label.regular'}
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
					textStyle={'ui.label.regular'}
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
					hideProtectedTicket={hideProtectedTicket}
					hideUntilProtectedTicket={hideUntilProtectedTicket}
					ticket={ticketType}
					isEligibleForPayNow={isEligibleForPayNow}
				/>
			</Conditional>
		</VoucherContainer>
	);
};

export default VoucherBody;
