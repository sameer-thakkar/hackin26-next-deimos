import classNames from 'classnames';
import { CurrencyDecisionSource } from 'src/types/booking';

import { Box, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';
import type { SystemStyleObject } from '@headout/pixie/types';

import Conditional from 'Components/common/conditional';
import { getBillableCurrencyMessageAndDescription } from 'Components/desktop/bookingItineraryCard/components/billableCurrencyUtil';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CurrencyChangeInfoIcon } from './CurrencyChangeInfoIcon';

interface ICurrencyChangeInfo {
	id: string;
	containerStyles?: string;
	infoIconProps: {
		shouldShowInfoIcon?: boolean;
		infoIconStyles?: SystemStyleObject;
		width?: number;
		height?: number;
	};
}

export const CurrencyChangeInfo = ({
	id,
	containerStyles = '',
	infoIconProps = {
		shouldShowInfoIcon: true,
		infoIconStyles: {},
		width: 14,
		height: 14,
	},
}: ICurrencyChangeInfo) => {
	const intl = useIntlAdapter();
	const {
		billableCurrency,
		billablePriceAsString,
		currency,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
		userBillablePriceV2,
		isCardCurrencyChargeExperimentTreatment,
	} = useBreakupContext({ id });

	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};

	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

	const isCardCurrencyChargeEnabled =
		isCardCurrencyChargeExperimentTreatment &&
		userBillablePriceV2?.currencyDecisionSource ===
			CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY;

	const { toolTipMessage: billableCurrencyInfo } =
		getBillableCurrencyMessageAndDescription({
			intl,
			showUserBillableCurrency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString,
			userBillablePriceV2: userBillablePriceV2,
			isCardCurrencyChargeEnabled,
		});

	return (
		<Conditional
			if={
				billableCurrencyCode !== currencyCode ||
				showUserBillableCurrency
			}
		>
			<Box
				className={classNames(
					css({
						display: 'flex',
						alignItems: 'center',
						gap: 'space.4',
						justifyContent: 'flex-start',
						marginTop: 'space.2',
					}),
					containerStyles,
				)}
			>
				<Text textStyle='ui.label.small' color='core.grey.700'>
					{billableCurrencyInfo}
				</Text>
				<Conditional if={infoIconProps.shouldShowInfoIcon}>
					<CurrencyChangeInfoIcon
						width={infoIconProps.width}
						height={infoIconProps.height}
						className={css.raw(
							css.raw({
								alignSelf: 'center',
								color: 'core.grey.700',
							}),
							infoIconProps.infoIconStyles,
						)}
					/>
				</Conditional>
			</Box>
		</Conditional>
	);
};
