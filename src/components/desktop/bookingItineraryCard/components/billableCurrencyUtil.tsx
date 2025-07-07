import { strings } from 'Constants/strings';

export const getBillableCurrencyMessageAndDescription = ({
	showUserBillableCurrency,
	userBillableCurrency,
	userBillableCurrencyCode,
	userBillablePriceAsString,
	billableCurrency,
	billableCurrencyCode,
	billableCurrencyName,
	billablePriceAsString,
	isPayLater = false,
}: {
	showUserBillableCurrency: boolean;
	userBillableCurrency: any;
	userBillableCurrencyCode: string;
	userBillablePriceAsString: string;
	billableCurrency: any;
	billableCurrencyCode: string;
	billableCurrencyName: string;
	billablePriceAsString: string;
	isPayLater?: boolean;
}) => {
	let toolTipMessage = strings.formatString(
			strings.CP_BILLABLE.YOU_PAY,
			userBillablePriceAsString,
		),
		toolTipDescription = null;

	if (
		showUserBillableCurrency &&
		userBillableCurrencyCode !== billableCurrencyCode
	) {
		toolTipDescription = strings.formatString(
			strings.CP_BILLABLE.DESCRIPTION_WITH_USER_CURRENCY,
			<b>{userBillableCurrencyCode}</b>,
		);
	} else if (showUserBillableCurrency && userBillableCurrency) {
		toolTipDescription = isPayLater
			? strings.formatString(
					strings.RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING,
					<b>{`${userBillableCurrency.currencyName} (${userBillableCurrencyCode})`}</b>,
					<b>{userBillablePriceAsString}</b>,
			  )
			: strings.formatString(
					strings.CP_BILLABLE.DESCRIPTION,
					<b>{`${userBillableCurrency.currencyName} (${userBillableCurrencyCode})`}</b>,
					<b>{userBillablePriceAsString}</b>,
			  );
	} else if (billableCurrency) {
		toolTipMessage = strings.formatString(
			strings.CP_BILLABLE.YOU_PAY,
			billablePriceAsString,
		);
		toolTipDescription = isPayLater
			? strings.formatString(
					strings.RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING,
					<b>{`${billableCurrencyName} (${billableCurrencyCode})`}</b>,
					<b>{billablePriceAsString}</b>,
			  )
			: strings.formatString(
					strings.CP_BILLABLE.DESCRIPTION,
					<b>{`${billableCurrencyName} (${billableCurrencyCode})`}</b>,
					<b>{billablePriceAsString}</b>,
			  );
	}

	return {
		toolTipMessage,
		toolTipDescription,
	};
};
