import React from 'react';
import { connect } from 'react-redux';
import Cookies from 'nookies';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { ListItem, UIList } from 'Containers/desktop/languageSelector';

import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

import { TickSvg } from 'Assets/commonSvgs';

import { getCurrenciesMap, getGeolocationCurrency } from 'Utils/stateUtils';

/* Redux */
import { changeCurrency } from 'Actions/currency';

import { COOKIE, CURRENCY_CODES } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledSpan = styled.span`
	&.text-element {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

type CurrencySelectorElementsProps = {
	currenciesMap?: any;
	onCurrencySelected?: (...args: any[]) => any;
	onChange?: (...args: any[]) => any;
	currencyCode?: string;
};

class CurrencySelectorElements extends React.PureComponent<CurrencySelectorElementsProps> {
	handleClickOutside = () => (this.props as any).onCloseModal();

	getAllCurrencies = () => {
		const {
			currenciesMap,
			// @ts-expect-error TS(2339): Property 'geolocationCurrency' does not exist on t... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			const currency = currenciesMap?.[currencyCode];
			if (!currency) return null;
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;

			return (
				<ListItem
					// @ts-expect-error TS(2769): No overload matches this call.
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

	changeCurrency = (currencyCode: any) => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			onChange,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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

const mapStateToProps = (state: any) => {
	const currenciesMap = getCurrenciesMap(state) || {};
	return {
		currenciesMap,
		geolocationCurrency: getGeolocationCurrency(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onCurrencySelected: ({ currencyCode }: any) => {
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
