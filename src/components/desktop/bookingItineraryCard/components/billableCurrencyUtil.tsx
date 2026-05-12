import React, { type ReactNode } from 'react';
import { CurrencyDecisionSource } from 'src/types/booking';

import type { TIntlAdapter } from 'I18n/types';

import type { UserBillablePriceV2 } from '../types';

const formatRichMessage = (
	template: string,
	...values: ReactNode[]
): ReactNode[] =>
	template.split(/(\{\d+\})/g).map((part, index) => {
		const match = part.match(/^\{(\d+)\}$/);
		if (!match) {
			return part;
		}

		return (
			<React.Fragment key={`${match[1]}-${index}`}>
				{values[Number(match[1])] ?? part}
			</React.Fragment>
		);
	});

export const getBillableCurrencyMessageAndDescription = ({
	intl,
	showUserBillableCurrency,
	userBillableCurrency,
	userBillableCurrencyCode,
	userBillablePriceAsString,
	billableCurrency,
	billableCurrencyCode,
	billableCurrencyName,
	billablePriceAsString,
	isPayLater = false,
	userBillablePriceV2,
	isCardCurrencyChargeEnabled,
}: {
	intl: TIntlAdapter;
	showUserBillableCurrency: boolean;
	userBillableCurrency: any;
	userBillableCurrencyCode: string;
	userBillablePriceAsString: string;
	billableCurrency: any;
	billableCurrencyCode: string;
	billableCurrencyName: string;
	billablePriceAsString: string;
	isPayLater?: boolean;
	userBillablePriceV2?: UserBillablePriceV2;
	isCardCurrencyChargeEnabled: boolean;
}) => {
	let toolTipMessage = intl.formatMessage(
		'CP_BILLABLE.YOU_PAY',
		userBillablePriceAsString,
	);
	let toolTipDescription: ReactNode = null;

	const isGettingChargedInCardCurrency =
		isCardCurrencyChargeEnabled &&
		userBillablePriceV2?.currencyDecisionSource ===
			CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY;

	const userCurrencyLabel = `${userBillableCurrency.currencyName} (${userBillableCurrencyCode})`;
	const billableCurrencyLabel = `${billableCurrencyName} (${billableCurrencyCode})`;

	if (isGettingChargedInCardCurrency) {
		toolTipDescription = formatRichMessage(
			intl.getTemplate('CP_BILLABLE.DESCRIPTION'),
			<b>{userCurrencyLabel}</b>,
			<b>{userBillablePriceAsString}</b>,
		);
	} else if (
		showUserBillableCurrency &&
		userBillableCurrencyCode !== billableCurrencyCode
	) {
		toolTipDescription = formatRichMessage(
			intl.getTemplate('CP_BILLABLE.DESCRIPTION_WITH_USER_CURRENCY'),
			<b>{userBillableCurrencyCode}</b>,
		);
	} else if (showUserBillableCurrency && userBillableCurrency) {
		toolTipDescription = isPayLater
			? formatRichMessage(
					intl.getTemplate(
						'RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING',
					),
					<b>{userCurrencyLabel}</b>,
					<b>{userBillablePriceAsString}</b>,
			  )
			: formatRichMessage(
					intl.getTemplate('CP_BILLABLE.DESCRIPTION'),
					<b>{userCurrencyLabel}</b>,
					<b>{userBillablePriceAsString}</b>,
			  );
	} else if (billableCurrency) {
		toolTipMessage = intl.formatMessage(
			'CP_BILLABLE.YOU_PAY',
			billablePriceAsString,
		);
		toolTipDescription = isPayLater
			? formatRichMessage(
					intl.getTemplate(
						'RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING',
					),
					<b>{billableCurrencyLabel}</b>,
					<b>{billablePriceAsString}</b>,
			  )
			: formatRichMessage(
					intl.getTemplate('CP_BILLABLE.DESCRIPTION'),
					<b>{billableCurrencyLabel}</b>,
					<b>{billablePriceAsString}</b>,
			  );
	}

	return {
		toolTipMessage,
		toolTipDescription,
	};
};
