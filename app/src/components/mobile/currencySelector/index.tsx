import React from 'react';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import {
	getCurrenciesMapFromList,
	getCurrencySymbolString,
} from 'app/src/utils/currency';
import { formatString } from 'app/src/utils/strings';
import { useAtomValue } from 'jotai';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { currencyAtom } from 'State/atoms/currency';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { setCurrencyCookie } from 'Utils/cookieUtils';
import { getTopAndMoreCurrencies } from 'Utils/currencyUtils';
import { filterPredicateFactory } from 'Utils/gen';

import { TOP_CURRENCIES } from 'Constants/constants';

import SelectorModal from '../selectorModal';

import {
	closeIcon,
	currencySelector,
	selectCurrencyText,
	selectorHeader,
} from './styles';

type TProps = {
	currencies: TCurrencies;
	geoLocationCurrency: TCurrency | null;
	deactivateModal?: (...args: any[]) => any;
};

const CurrencySelector = ({
	currencies,
	geoLocationCurrency,
	deactivateModal,
}: TProps) => {
	const currentCurrency = useAtomValue(currencyAtom) as TCurrency;
	const dictionary = useAtomValue(dictionaryAtom);
	const currenciesMap = getCurrenciesMapFromList(currencies);
	const geoLocationCurrencyCode = geoLocationCurrency?.code;

	let currencyCodesList = Array.from(
		new Set([
			...TOP_CURRENCIES,
			...currencies.map(currency => currency.code),
		]),
	);

	if (
		geoLocationCurrencyCode &&
		currencyCodesList.indexOf(geoLocationCurrencyCode) !== -1
	) {
		//removes the geolocation currency from the current order
		currencyCodesList.splice(
			currencyCodesList.indexOf(geoLocationCurrencyCode),
			1,
		);
		currencyCodesList.unshift(geoLocationCurrencyCode);
	}

	const changeCurrency = (currencyCode: string) => {
		if (currentCurrency?.code !== currencyCode) {
			notify.showConfirmation(
				formatString(
					dictionary.SELECTOR_MODAL.CURRENCY_CHANGE,
					currencyCode,
				),
				3000,
			);
			setCurrencyCookie(currencyCode);
			window.location.reload();
		}
	};

	const getSelectionList = (currencyCodesList: any[]) => {
		return currencyCodesList.map(currencyCode =>
			getCurrencyItem(currenciesMap?.[currencyCode]),
		);
	};

	const [topCurrencyCodesList, otherCurrencyCodesList] =
		getTopAndMoreCurrencies(currencyCodesList);
	return (
		<div className={currencySelector}>
			<div className={selectorHeader}>
				<LSpan className={selectCurrencyText}>
					{dictionary.SELECT_CURRENCY}
				</LSpan>
				<CloseIcon className={closeIcon} onClick={deactivateModal} />
			</div>
			<SelectorModal
				className='currency-selector'
				selection={currentCurrency?.code}
				selectionList={getSelectionList(topCurrencyCodesList)}
				secondarySelectionList={getSelectionList(
					otherCurrencyCodesList,
				)}
				onSelectionChange={changeCurrency}
				filterPredicateFactory={filterPredicateFactory}
				deactivateModal={deactivateModal}
				primaryListHeading={dictionary.POPULAR_CURRENCIES}
				secondaryListHeading={dictionary.MORE_CURRENCIES}
			/>
		</div>
	);
};

const getCurrencyItem = (currency: TCurrency) => {
	if (!currency) return {};
	const { code, currencyName, localSymbol } = currency;
	const symbolString = getCurrencySymbolString(code, localSymbol);

	return {
		htmlText: (
			<>
				<span>{symbolString}</span> • {currencyName}
			</>
		),
		selectionText: `${currencyName} (${symbolString})`,
		selectionCode: code,
	};
};

export default CurrencySelector;
