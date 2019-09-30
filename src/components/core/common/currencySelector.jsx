import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { Cookies, withCookies } from 'react-cookie';
import { changeCurrency } from 'Actions/currency';
import { CURRENCY_CONVERSION_CODES } from 'Constants/constants';
import StateUtils from 'Utils/stateUtils';
import EmbedSVG from './embedSVG';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';

class CurrencySelectorElements extends React.PureComponent {
	static propTypes = {
		currenciesMap: PropTypes.object,
		onCurrencySelected: PropTypes.func.isRequired,
		onChange: PropTypes.func,
		currencyCode: PropTypes.string,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor(props) {
		super(props);
		this.alertSVG = require('Static/svg/alert.svg');
	}

	getAllCurrencies() {
		const { currenciesMap, currencyCode: currentCurrencyCode } = this.props;
		const currencyCodesList = CURRENCY_CONVERSION_CODES.join(',').split(
			',',
		);
		if (currencyCodesList.indexOf(currentCurrencyCode) === -1) {
			currencyCodesList.push(currentCurrencyCode);
		}
		return currencyCodesList.map((currencyCode, key) => {
			const currency = currenciesMap.get(currencyCode);
			if (!currency) return null;
			const { code, currencyName, localSymbol } = currency;
			const current = currentCurrencyCode === code;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;
			return (
				<li
					key={key}
					className={`core-currency ${
						current ? 'core-currency-current' : ''
					}`}
					onClick={() => this.changeCurrency(code)}
				>
					<span className='core-currency-text'>
						{currencyName} ({symbolString})
					</span>
					<span className='core-currency-check'>
						{current ? (
							<EmbedSVG
								path={this.alertSVG}
								symbolID='checkIcon'
							/>
						) : null}
					</span>
				</li>
			);
		});
	}

	changeCurrency(currencyCode) {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			cookies,
			onChange,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			onCurrencySelected({ currencyCode, cookies });
			if (onChange) onChange();
		}
	}

	render() {
		return (
			<div className='currency-selector'>
				<div className='sub-heading'>
					<LSpan>{strings.NBD_MENU.CURRENCY.TITLE}:</LSpan>
				</div>
				<ul className='core-currencies-list'>
					{this.getAllCurrencies()}
				</ul>
			</div>
		);
	}
}

const mapStateToProps = (state, _ownProps) => {
	const currenciesMap =
		state.getIn(['currencies', 'currenciesMap']) || new Map();

	return {
		currenciesMap,
		currencyCode: StateUtils.getCurrentCurrency(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onCurrencySelected: ({ currencyCode, cookies }) => {
		dispatch(changeCurrency({ currencyCode, cookies }));
		window.location.reload();
	},
});

const CurrencySelector = withCookies(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(CurrencySelectorElements),
);

export default CurrencySelector;
