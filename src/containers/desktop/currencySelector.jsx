import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { changeCurrency } from 'Actions/currency';
import { COOKIE, CURRENCY_CODES } from 'Constants/constants';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getGeolocationCurrency,
} from 'Utils/stateUtils';
import { UIList, ListItem } from 'Containers/desktop/languageSelector';
import Cookies from 'nookies';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

class CurrencySelectorElements extends React.PureComponent {
	static propTypes = {
		currenciesMap: PropTypes.object,
		onCurrencySelected: PropTypes.func.isRequired,
		onChange: PropTypes.func,
		currencyCode: PropTypes.string,
	};

	handleClickOutside = () => this.props.onCloseModal();

	getAllCurrencies = () => {
		const {
			currenciesMap,
			geolocationCurrency,
			currencyCode: currentCurrencyCode,
		} = this.props;
		let currencyCodesList;
		currencyCodesList = CURRENCY_CODES.join(',').split(',');
		if (currencyCodesList.indexOf(geolocationCurrency) !== -1) {
			currencyCodesList.splice(
				currencyCodesList.indexOf(geolocationCurrency),
				1,
			);
		}
		currencyCodesList.unshift(geolocationCurrency);
		return currencyCodesList.map((currencyCode, key) => {
			const currency = currenciesMap.get(currencyCode);
			if (!currency) return null;
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;
			if (code === currentCurrencyCode) return null;
			return (
				<ListItem key={key} onClick={() => this.changeCurrency(code)}>
					<span className='text-element'>
						{currencyName} ({symbolString})
					</span>
				</ListItem>
			);
		});
	};

	changeCurrency = currencyCode => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			onChange,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			onCurrencySelected({ currencyCode });
			if (onChange) onChange();
		}
	};

	render() {
		return (
			<UIList className={'currency-list'}>
				{this.getAllCurrencies()}
			</UIList>
		);
	}
}

const mapStateToProps = (state, _ownProps) => {
	const currenciesMap = getCurrenciesMap(state) || new Map();
	return {
		currenciesMap,
		currencyCode: getCurrentCurrency(state),
		geolocationCurrency: getGeolocationCurrency(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onCurrencySelected: ({ currencyCode }) => {
		dispatch(changeCurrency({ currencyCode }));
		Cookies.set({}, COOKIE.CURRENT_CURRENCY, currencyCode, {
			httpOnly: false,
			path: '/',
		});
		window.location.reload();
	},
});

const CurrencySelector = connect(
	mapStateToProps,
	mapDispatchToProps,
)(enhanceWithClickOutside(CurrencySelectorElements));

export default CurrencySelector;
