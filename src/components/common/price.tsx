import React from 'react';
import { connect } from 'react-redux';

import { formatPrice } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

type PriceElementsProps = {
	className?: string;
	currencyCode?: string;
	amount?: string | number;
	currenciesMap?: any;
};

const PriceElements = ({
	className,
	currencyCode,
	currenciesMap,
	amount,
}: PriceElementsProps) => {
	if (!currenciesMap || !currencyCode || !amount) return null;
	const currency = currenciesMap?.[currencyCode];
	if (!currency) return null;
	return <span className={className}>{formatPrice(amount, currency)}</span>;
};

const mapStateToProps = (state: any, _ownProps: any) => ({
	currenciesMap: getCurrenciesMap(state),
});

const Price = connect(mapStateToProps)(PriceElements);

export default Price;
