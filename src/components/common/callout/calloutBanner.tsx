import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { InfoIcon } from 'Assets/svg/infoIcon';
import WarningIcon from 'Assets/svg/warningIcon';

import { strings } from 'Constants/strings';

import { DummyCallout, VoucherCallout } from '../vouchers/voucher/styles';

const CalloutBanner = ({
	// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
	type,
	availableSlotsLink = '',
	bookingAdvanceHour = '',
	slotSubmissionLink = '',
}) => {
	switch (type) {
		case 'isDummy':
			return (
				<DummyCallout>
					<WarningIcon />
					<LP>{strings.VOUCHER.DUMMY_CALLOUT_COPY}</LP>
				</DummyCallout>
			);
		case 'isEscortedEntry':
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
		case 'isTicketExchange':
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
		case 'isPseudoOpenDated':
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
		default:
			return;
	}
};

export default CalloutBanner;
