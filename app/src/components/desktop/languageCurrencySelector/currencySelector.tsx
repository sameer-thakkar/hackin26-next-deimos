'use client';

import React from 'react';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import { getCurrenciesMapFromList } from 'app/src/utils/currency';
import { useAtomValue } from 'jotai';

import LH3 from 'Components/common/localizedTags/localizedHeading3';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { getTopAndMoreCurrencies } from 'Utils/currencyUtils';

import { TOP_CURRENCIES } from 'Constants/constants';

import CurrencyItem from './currencyItem';
import {
	currencyHeading,
	gridContainer,
	gridRow,
	headingContainer,
	horizontalLine,
} from './styles';

type TProps = {
	currencies: TCurrencies;
	geolocationCurrency: TCurrency | null;
	currentCurrencyCode: string;
	onChange: () => void;
};

const CurrencySelector = ({
	currencies,
	currentCurrencyCode,
	geolocationCurrency,
	onChange,
}: TProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const currenciesMap = getCurrenciesMapFromList(currencies);

	let currencyCodesList = Array.from(
		new Set([
			...TOP_CURRENCIES,
			...currencies.map(currency => currency.code),
		]),
	);

	if (geolocationCurrency !== null) {
		//removes the geolocation currency from the current order
		currencyCodesList.splice(
			currencyCodesList.indexOf(geolocationCurrency.code),
			1,
		);
		//inserts the same at 0/1 index
		currencyCodesList.splice(
			currentCurrencyCode ? 1 : 0,
			0,
			geolocationCurrency.code,
		);
	}
	const [topCurrencyCodesList, otherCurrencyCodesList] =
		getTopAndMoreCurrencies(currencyCodesList);

	return (
		<div className={gridContainer}>
			<div className={gridRow}>
				<div className={headingContainer}>
					<LH3 className={currencyHeading}>
						{dictionary.POPULAR_CURRENCIES}
					</LH3>
					<span className={horizontalLine} />
				</div>
				{topCurrencyCodesList.map((currencyCode, index) => (
					<CurrencyItem
						currency={currenciesMap?.[currencyCode]}
						currentCurrencyCode={currentCurrencyCode}
						onClick={onChange}
						key={index}
					/>
				))}
			</div>
			<div className={gridRow}>
				<div className={headingContainer}>
					<LH3 className={currencyHeading}>
						{dictionary.MORE_CURRENCIES}
					</LH3>
					<span className={horizontalLine} />
				</div>
				{otherCurrencyCodesList.map((currencyCode, index) => (
					<CurrencyItem
						currency={currenciesMap?.[currencyCode]}
						currentCurrencyCode={currentCurrencyCode}
						onClick={onChange}
						key={index}
					/>
				))}
			</div>
		</div>
	);
};

export default CurrencySelector;
