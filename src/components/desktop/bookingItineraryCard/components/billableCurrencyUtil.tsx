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
	let toolTipMessage = null,
		toolTipDescription = null;
	if (showUserBillableCurrency && userBillableCurrency) {
		toolTipMessage = strings.formatString(
			strings.CP_BILLABLE.CURRENCY,
			userBillableCurrencyCode,
		);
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
			strings.CP_BILLABLE.CURRENCY,
			billableCurrencyCode,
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
