import React from 'react';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import { getCurrenciesMap, getCurrentLanguageCode } from 'Utils/stateUtils';

type PriceElementsProps = {
	className?: string;
	currencyCode?: string;
	amount?: number;
	currenciesMap?: any;
	lang: string;
};

const PriceElements = ({
	className,
	currencyCode,
	currenciesMap,
	amount,
	lang,
}: PriceElementsProps) => {
	if (!currenciesMap || !currencyCode || !amount) return null;
	const currency = currenciesMap?.[currencyCode];
	if (!currency) return null;
	return (
		<span data-qa-marker='qaid-price' className={className}>
			{getLocalisedPrice(amount, currency, lang)}
		</span>
	);
};

const mapStateToProps = (state: any, _ownProps: any) => ({
	currenciesMap: getCurrenciesMap(state),
	lang: getCurrentLanguageCode(state),
});

const Price = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return <PriceElements {...ownProps} {...stateProps} dispatch={dispatch} />;
};

export default Price;
