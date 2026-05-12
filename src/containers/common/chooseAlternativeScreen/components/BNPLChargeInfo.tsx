import dayjs from 'dayjs';
import type { ItineraryDetails } from 'src/types/booking';

import { Box, Icon, Text } from '@headout/eevee';
import InfoCircleFilled from '@headout/onix/web/ui/fill/InfoCircleFilled';
import { css } from '@headout/pixie/css';

import { SlideInContainer } from 'Components/mobile/compactBookingItineraryCard/components/SlideInContainer';

import { formatPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const container = css({
	paddingX: '1rem',
	paddingY: '0.5rem',
	backgroundColor: 'core.grey.200',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'flex-start',
	overflow: 'hidden',
	position: 'fixed',
	bottom: '4.75rem',
	transform: 'translateY(0)',
	transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
	opacity: 1,
	color: 'core.grey.900',
	zIndex: 2,
	boxShadow: '0px -2px 6px rgba(0,0,0,0.1)',
});

const containerHidden = css({
	transform: 'translateY(100%)',
	opacity: 0,
});

interface BNPLChargeInfoProps {
	bnplInfo: ItineraryDetails['bnpl'];
	selectedDate: string;
	cancellableUptoInMinutes: number;
	chargeCancellationDeadlineHours: number;
	selectedTime: string;
}

export const BNPLChargeInfo = ({
	bnplInfo,
	selectedDate,
	cancellableUptoInMinutes,
	chargeCancellationDeadlineHours,
	selectedTime,
}: BNPLChargeInfoProps) => {
	const intl = useIntlAdapter();
	const isMobile = !PlatformUtils.isDesktop();

	const chargeDate = dayjs(`${selectedDate}T${selectedTime}`)
		.subtract(cancellableUptoInMinutes, 'minute')
		.subtract(chargeCancellationDeadlineHours, 'hour');

	const cancelBeforeDate = dayjs(`${selectedDate}T${selectedTime}`).subtract(
		cancellableUptoInMinutes,
		'minute',
	);

	if (!bnplInfo) {
		return null;
	}

	const bnplChargeInfo = {
		chargeAmount: formatPrice(bnplInfo?.amount?.value, {
			code: bnplInfo?.amount?.currencyCode ?? '',
			symbol: bnplInfo?.amount?.currencyLocalSymbol,
			localSymbol: bnplInfo?.amount?.currencyLocalSymbol,
			precision: 2,
			currency: bnplInfo?.amount?.currencyCode,
			currencyName: bnplInfo?.amount?.currencyCode,
		}),
		chargeDate: dayjs(chargeDate).format('MMM DD, YYYY'),
		chargeTime: dayjs(chargeDate).format('hh:mma'),
		cancelBeforeDate: dayjs(cancelBeforeDate).format('MMM DD, YYYY'),
		cancelBeforeTime: dayjs(cancelBeforeDate).format('hh:mma'),
	};

	const getBnplChargeInfoText = () => {
		if (bnplInfo.isScheduledChargeInProgress) {
			return intl.formatMessage(
				'RESERVE_NOW_PAY_LATER.BNPL_CHARGE_SCHEDULED',
				bnplChargeInfo?.chargeDate,
				bnplChargeInfo?.chargeTime,
				dayjs(bnplInfo.chargeDeadline.timestampLocal.timestamp).format(
					'MMM DD, YYYY hh:mma',
				),
			);
		}

		return intl.formatMessage(
			'RESERVE_NOW_PAY_LATER.RESERVE_NOW_DESC',
			bnplChargeInfo?.chargeAmount,
			bnplChargeInfo?.chargeDate,
			bnplChargeInfo?.chargeTime,
			bnplChargeInfo?.cancelBeforeDate,
			bnplChargeInfo?.cancelBeforeTime,
		);
	};

	if (bnplInfo.status !== 'SCHEDULED') {
		return null;
	}

	if (isMobile) {
		return (
			<SlideInContainer
				shouldShow={isMobile}
				containerClassName={container}
				containerHiddenClassName={containerHidden}
			>
				<Box
					className={css({
						display: 'flex',
						alignItems: 'center',
					})}
					data-qa-marker='bnpl-charge-info-container'
				>
					<Icon
						svg={InfoCircleFilled}
						width={16}
						height={16}
						className={css({
							marginRight: 'space.4',
							alignSelf: 'flex-start',
						})}
						data-qa-marker='bnpl-charge-info-icon'
					/>
					<Text
						textStyle='ui.label.small.heavy'
						className={css({
							display: 'flex',
							alignItems: 'center',
						})}
						data-qa-marker='bnpl-charge-info-text'
					>
						{getBnplChargeInfoText()}
					</Text>
				</Box>
			</SlideInContainer>
		);
	}

	return (
		<Box
			as='div'
			className={css({
				paddingBottom: 'space.16',
				display: 'flex',
				alignItems: 'center',
				maxWidth: '49.5rem',
				textWrap: 'wrap',
			})}
			data-qa-marker='bnpl-charge-info-container'
		>
			<Icon
				svg={InfoCircleFilled}
				data-qa-marker='bnpl-charge-info-icon'
				width={16}
				height={16}
				className={css({
					marginRight: 'space.6',
				})}
			/>
			<Text
				as='p'
				textStyle='ui.label.regular.heavy'
				data-qa-marker='bnpl-charge-info-text'
			>
				{getBnplChargeInfoText()}
			</Text>
		</Box>
	);
};
