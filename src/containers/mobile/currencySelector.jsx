/* Node Dependencies */
import React from 'react';
import Cookies from 'nookies';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS, Map } from 'immutable';
import withCookies from 'HOC/withCookies';

/* Components */
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';
import SelectionListItem from 'Models/selectionListItem';

/* Utilities */
import { changeCurrency } from 'Actions/currency';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getGeolocationCurrency,
} from 'Utils/stateUtils';
import { filterPredicateFactory } from 'Utils/gen';

/* Constants */
import { strings } from 'Constants/strings';
import { COOKIE, CURRENCY_CODES } from 'Constants/constants';

class CurrencySelectorElements extends React.Component {
	static propTypes = {
		currenciesMap: PropTypes.object,
		onCurrencySelected: PropTypes.func,
		deactivateModal: PropTypes.func,
		currencyCode: PropTypes.string,
		cookies: PropTypes.object,
	};

	getSelectionList = () => {
		const { currenciesMap, geolocationCurrency } = this.props;
		let currencyCodesList;
		currencyCodesList = CURRENCY_CODES.join(',').split(',');
		if (currencyCodesList.indexOf(geolocationCurrency) !== -1) {
			currencyCodesList.splice(
				currencyCodesList.indexOf(geolocationCurrency),
				1,
			);
		}
		currencyCodesList.unshift(geolocationCurrency);
		return currencyCodesList.map(currencyCode => {
			const currency = currenciesMap.get(currencyCode);
			if (!currency) return new SelectionListItem();
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;
			return fromJS({
				selectionText: `${currencyName} (${symbolString})`,
				selectionCode: code,
			});
		});
	};

	changeCurrency = currencyCode => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			cookies,
			isHeader,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			onCurrencySelected({ currencyCode, cookies });
			notify.showConfirmation(
				strings.formatString(
					strings.SELECTOR_MODAL.CURRENCY_CHANGE,
					currencyCode,
				),
				3000,
			);
			if (isHeader) {
				Cookies.set({}, COOKIE.CURRENT_CURRENCY, currencyCode, {
					httpOnly: false,
					path: '/',
				});

				window.location.reload();
			}
		}
	};

	render() {
		const {
			currencyCode: currentCurrencyCode,
			deactivateModal,
		} = this.props;
		return (
			<SelectorModal
				className='currency-selector'
				selection={currentCurrencyCode || 'USD'}
				selectionList={this.getSelectionList()}
				onSelectionChange={this.changeCurrency}
				filterPredicate={filterPredicateFactory()}
				deactivateModal={deactivateModal}
			/>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	currenciesMap: getCurrenciesMap(state) || new Map(),
	currencyCode: getCurrentCurrency(state),
	geolocationCurrency: getGeolocationCurrency(state),
});

const mapDispatchToProps = dispatch => ({
	onCurrencySelected: ({ currencyCode, cookies }) => {
		dispatch(changeCurrency({ currencyCode, cookies }));
	},
});

const CurrencySelector = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(CurrencySelectorElements),
);

export default CurrencySelector;
