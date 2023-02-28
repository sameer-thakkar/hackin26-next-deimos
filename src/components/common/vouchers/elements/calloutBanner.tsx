import WarningIcon from 'Assets/svg/warningIcon';
import { DummyCallout, VoucherCallout } from '../voucher/styles';
import { strings } from 'Constants/strings';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { InfoIcon } from 'Assets/svg/infoIcon';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';

const CalloutBanner = ({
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
					<LP>{strings.DUMMY_CALLOUT_COPY}</LP>
				</DummyCallout>
			);
		case 'isEscortedEntry':
			return (
				<VoucherCallout>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER_ESCORTED_ENTRY_CALLOUT.TITLE}
						</LH3>
					</div>
					<LP className='callout-message'>
						{strings.VOUCHER_ESCORTED_ENTRY_CALLOUT.PARAGRAPH}
					</LP>
				</VoucherCallout>
			);
		case 'isWanderfestBooking':
			return (
				<VoucherCallout>
					<div className='icon-container'>
						<InfoIcon />
						<LH3 className='callout-heading'>
							{strings.VOUCHER.WANDERFEST_CALLOUT_HEADING}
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
											{strings.VOUCHER.CLICK_HERE}
										</LSpan>
									</a>
									{` ${strings.VOUCHER.WANDERFEST_CALLOUT_CHECK_SLOT_MESSAGE}`}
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
											{strings.VOUCHER.CLICK_HERE}
										</LSpan>
									</a>
									{` ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.FIRST_HALF}`}
									<LSpan className='highlight'>
										{` ${bookingAdvanceHour} ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.HOURS_BEFORE}`}
									</LSpan>
									{` ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.SECOND_HALF}`}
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
									<LSpan>{strings.VOUCHER.CLICK_HERE}</LSpan>
								</a>
								{` ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.FIRST_HALF}`}
								<LSpan className='highlight'>
									{` ${bookingAdvanceHour} ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.HOURS_BEFORE}`}
								</LSpan>
								{` ${strings.VOUCHER.WANDERFEST_CALLOUT_RESERVE_MESSAGE.SECOND_HALF}`}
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
