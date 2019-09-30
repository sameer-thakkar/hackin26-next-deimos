import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Gen from 'Utils/gen';

class PriceElements extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string,
		currencyCode: PropTypes.string,
		amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
		currenciesMap: PropTypes.object,
	};
	getPrice = () => {
		const { currencyCode, currenciesMap, amount } = this.props;
		if (!currenciesMap || !currencyCode || !amount) return null;
		const currency = currenciesMap.get(currencyCode);
		if (!currency) return null;
		return Gen.formatPrice(amount, currency);
	};
	render() {
		const { className } = this.props;
		return <span className={className}>{this.getPrice()}</span>;
	}
}

const mapStateToProps = (state, _ownProps) => {
	const currenciesMap = state.getIn(['currencies', 'currenciesMap']);

	return {
		currenciesMap,
	};
};

const Price = connect(mapStateToProps)(PriceElements);

export default Price;
