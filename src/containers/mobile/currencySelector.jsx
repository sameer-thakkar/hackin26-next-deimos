import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS, Map } from 'immutable';
import { Cookies, withCookies } from 'react-cookie';
import { changeCurrency } from 'Actions/currency';
import { CURRENCY_CODES } from 'Constants/constants';
import StateUtils from 'Utils/stateUtils';
import SelectorModal from 'Components/core/mobile/selectorModal';
import SelectionListItem from 'Models/selectionListItem';
import Gen from 'Utils/gen';
import { notify } from 'Components/core/common/notify';
import { strings } from 'Constants/strings';

class CurrencySelectorElements extends React.Component {
	static propTypes = {
		currenciesMap: PropTypes.object,
		onCurrencySelected: PropTypes.func.isRequired,
		deactivateModal: PropTypes.func,
		currencyCode: PropTypes.string,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	getSelectionList = () => {
		const { currenciesMap, currencyCode: currentCurrencyCode } = this.props;
		const currencyCodesList = CURRENCY_CODES.join(',').split(',');
		if (currencyCodesList.indexOf(currentCurrencyCode) === -1) {
			currencyCodesList.push(currentCurrencyCode);
		}
		return currencyCodesList.map(currencyCode => {
			const currency = currenciesMap.get(currencyCode);
			if (!currency) return new SelectionListItem();
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;
			return new SelectionListItem(
				fromJS({
					selectionText: `${currencyName} (${symbolString})`,
					selectionCode: code,
				}),
			);
		});
	};

	changeCurrency = currencyCode => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			cookies,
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
				filterPredicate={Gen.filterPredicateFactory()}
				deactivateModal={deactivateModal}
			/>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	currenciesMap: StateUtils.getCurrenciesMap(state) || new Map(),
	currencyCode: StateUtils.getCurrentCurrency(state),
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
