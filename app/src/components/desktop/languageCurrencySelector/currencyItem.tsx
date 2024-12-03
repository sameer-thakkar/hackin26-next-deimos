'use client';

import type { TCurrency } from 'app/src/api/currency';
import { getCurrencySymbolString } from 'app/src/utils/currency';

import { setCurrencyCookie } from 'Utils/cookieUtils';

import { pickerItem, symbolBold } from './styles';

const CurrencyItem = ({
	currency,
	currentCurrencyCode,
	onClick,
}: {
	currency: TCurrency;
	currentCurrencyCode: string;
	onClick: () => void;
}) => {
	if (!currency) return null;
	const { code, currencyName, localSymbol } = currency;
	const symbolString = getCurrencySymbolString(code, localSymbol);

	const onCurrencyChangeClick = () => {
		if (currentCurrencyCode !== code) {
			setCurrencyCookie(currency.code);
			window.location.reload();
		}
		onClick();
	};

	return (
		<div
			className={pickerItem({ isActive: code === currentCurrencyCode })}
			onClick={onCurrencyChangeClick}
			data-qa-marker={`currency-${code}`}
		>
			<div className={symbolBold}>{symbolString} • </div>
			{currencyName}
		</div>
	);
};

export default CurrencyItem;
