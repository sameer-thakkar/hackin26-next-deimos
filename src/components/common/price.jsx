import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { formatPrice } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

const PriceElements = ({ className, currencyCode, currenciesMap, amount }) => {
	if (!currenciesMap || !currencyCode || !amount) return null;
	const currency = currenciesMap.get(currencyCode);
	if (!currency) return null;
	return <span className={className}>{formatPrice(amount, currency)}</span>;
};

PriceElements.propTypes = {
	className: PropTypes.string,
	currencyCode: PropTypes.string,
	amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
	currenciesMap: PropTypes.object,
};

const mapStateToProps = (state, _ownProps) => ({
	currenciesMap: getCurrenciesMap(state),
});

const Price = connect(mapStateToProps)(PriceElements);

export default Price;
