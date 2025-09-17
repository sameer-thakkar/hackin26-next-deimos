import type { CalloutBannerProps } from 'Components/common/callout/interface';
import { CalloutBannerTypes } from 'Components/common/callout/interface';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';
import {
	CalloutContainer,
	DummyCallout,
	MachineTranslatedContentCallout,
	VoucherCallout,
} from 'Components/common/vouchers/voucher/styles';

import { TranslateIcon } from 'Assets/svg/desktop/productPage';
import { InfoIcon } from 'Assets/svg/infoIcon';
import WarningIcon from 'Assets/svg/warningIcon';

import { strings } from 'Constants/strings';

const CalloutBanner = ({
	type,
	htmlContent = '',
	availableSlotsLink = '',
	bookingAdvanceHour = '',
	slotSubmissionLink = '',
	currentLangDisplayName,
	onPrimaryCtaClick,
	isSwitchedToOriginalLang,
}: CalloutBannerProps) => {
	const handleMachineTranslatedPrimaryCTAClick = () => {
		onPrimaryCtaClick?.();
	};

	const getCTAText = () => {
		if (isSwitchedToOriginalLang) {
			return strings.formatString(
				strings.PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_TRANSLATED,
				// @ts-ignore-next-line to be fixed by code owners
				currentLangDisplayName,
			);
		} else {
			return strings.PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_ORIGINAL;
		}
	};

	switch (type) {
		case CalloutBannerTypes.isDummy:
			return (
				<DummyCallout>
					<WarningIcon />
					<LP>{strings.VOUCHER.DUMMY_CALLOUT_COPY}</LP>
				</DummyCallout>
			);
		case CalloutBannerTypes.isEscortedEntry:
			return (
				<VoucherCallout>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER.ESCORTED_ENTRY_CALLOUT.TITLE}
						</LH3>
					</div>
					<LP className='callout-message'>
						{strings.VOUCHER.ESCORTED_ENTRY_CALLOUT.PARAGRAPH}
					</LP>
				</VoucherCallout>
			);
		case CalloutBannerTypes.isTicketExchange:
			return (
				<VoucherCallout>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER.ESCORTED_ENTRY_CALLOUT.TITLE}
						</LH3>
					</div>
					<LP className='callout-message'>
						{strings.VOUCHER.EXCHANGE_TICKET_NOTE}
					</LP>
				</VoucherCallout>
			);
		case CalloutBannerTypes.isPseudoOpenDated:
			return (
				<VoucherCallout>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER.PSEUDO_OPEN_DATED.HEADING}
						</LH3>
					</div>
					{availableSlotsLink ? (
						<div>
							<LP className='callout-message'>
								<>
									{`1. `}
									<a
										href={availableSlotsLink}
										target='_blank'
										rel='noopener noreferrer'
									>
										<LSpan>
											{
												strings.VOUCHER
													.PSEUDO_OPEN_DATED
													.CLICK_HERE
											}
										</LSpan>
									</a>
									{` ${strings.VOUCHER.PSEUDO_OPEN_DATED.CHECK_SLOT_MESSAGE}`}
								</>
							</LP>
							<LP className='callout-message'>
								{`2. `}
								<>
									<a
										href={slotSubmissionLink}
										target='_blank'
										rel='noopener noreferrer'
									>
										<LSpan>
											{
												strings.VOUCHER
													.PSEUDO_OPEN_DATED
													.CLICK_HERE
											}
										</LSpan>
									</a>
									{` ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.FIRST_HALF}`}
									<LSpan className='highlight'>
										{` ${bookingAdvanceHour} ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.HOURS_BEFORE}`}
									</LSpan>
									{` ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.SECOND_HALF}`}
								</>
							</LP>
						</div>
					) : (
						<LP className='callout-message'>
							<>
								<a
									href={slotSubmissionLink}
									target='_blank'
									rel='noopener noreferrer'
								>
									<LSpan>
										{
											strings.VOUCHER.PSEUDO_OPEN_DATED
												.CLICK_HERE
										}
									</LSpan>
								</a>
								{` ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.FIRST_HALF}`}
								<LSpan className='highlight'>
									{` ${bookingAdvanceHour} ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.HOURS_BEFORE}`}
								</LSpan>
								{` ${strings.VOUCHER.PSEUDO_OPEN_DATED.RESERVE_MESSAGE.SECOND_HALF}`}
							</>
						</LP>
					)}
				</VoucherCallout>
			);
		case CalloutBannerTypes.isMachineTranslatedContent:
			return (
				<MachineTranslatedContentCallout className='mtc-callout'>
					<TranslateIcon className='icon-container' />
					<div className='text-container'>
						<LP className='text'>
							{isSwitchedToOriginalLang
								? strings.PP_MACHINE_TRANSLATED_CALLOUT_HEADING_ORIGINAL
								: strings.PP_MACHINE_TRANSLATED_CALLOUT_HEADING_TRANSLATED}
						</LP>
						<LP
							className='cta'
							onClick={handleMachineTranslatedPrimaryCTAClick}
						>
							{getCTAText()}
						</LP>
					</div>
				</MachineTranslatedContentCallout>
			);
		case CalloutBannerTypes.isHTMLBasedContent: {
			return (
				<CalloutContainer>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER.ESCORTED_ENTRY_CALLOUT.TITLE}
						</LH3>
					</div>
					<RedemptionInstruction data={htmlContent} />
				</CalloutContainer>
			);
		}
		default:
			return <></>;
	}
};

export default CalloutBanner;
