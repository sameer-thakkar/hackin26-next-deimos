import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Cookies from 'nookies';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import { ListItem, UIList } from 'Containers/desktop/languageSelector';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

/* Redux */
import { changeCurrency } from 'Actions/currency';

/* Constants */
import { COOKIE, CURRENCY_CODES } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Utilities */
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getGeolocationCurrency,
} from 'Utils/stateUtils';
import Conditional from 'Components/common/conditional';
import { TickSvg } from 'Assets/commonSvgs';

const StyledSpan = styled.span`
	&.text-element {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

class CurrencySelectorElements extends React.PureComponent {
	static propTypes = {
		currenciesMap: PropTypes.object,
		onCurrencySelected: PropTypes.func,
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

		currencyCodesList = Array.from(
			new Set([currentCurrencyCode, ...CURRENCY_CODES]),
		);

		if (currencyCodesList.indexOf(geolocationCurrency) !== -1) {
			currencyCodesList.splice(
				currencyCodesList.indexOf(geolocationCurrency),
				1,
			);
		}
		currencyCodesList.splice(
			currentCurrencyCode ? 1 : 0,
			0,
			geolocationCurrency,
		);

		return currencyCodesList.map((currencyCode, key) => {
			const currency = currenciesMap?.[currencyCode];
			if (!currency) return null;
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;

			return (
				<ListItem
					$isActive={code === currentCurrencyCode}
					key={key}
					onClick={() => this.changeCurrency(code)}
				>
					<StyledSpan className='text-element'>
						{currencyName} ({symbolString})
					</StyledSpan>
					<Conditional if={code === currentCurrencyCode}>
						<TickSvg />
					</Conditional>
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
	const currenciesMap = getCurrenciesMap(state) || {};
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
