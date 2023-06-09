import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { setCurrencyCookie } from 'Utils/cookieUtils';
import {
	getCurrencySymbolString,
	getTopAndMoreCurrencies,
} from 'Utils/currencyUtils';
import { filterPredicateFactory } from 'Utils/gen';
import {
	getCurrenciesMap,
	getCurrencyCodesListFromMap,
	getCurrentCurrency,
	getGeolocationCurrency,
} from 'Utils/stateUtils';

import { changeCurrency } from 'Actions/currency';

import { TOP_CURRENCIES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const CurrencySelectorStyled = styled.div`
	height: 100%;
	padding-top: 2rem;

	.selector-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 2.4rem;

		.close-icon {
			cursor: pointer;
		}
	}

	.select-currency {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type CurrencySelectorElementsProps = {
	currenciesMap?: any;
	onCurrencySelected?: (...args: any[]) => any;
	deactivateModal?: (...args: any[]) => any;
	currencyCode?: string;
	cookies?: any;
};

class CurrencySelectorElements extends React.Component<CurrencySelectorElementsProps> {
	changeCurrency = (currencyCode: any) => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			cookies,
			// @ts-expect-error TS(2339): Property 'isHeader' does not exist on type 'Readon... Remove this comment to see the full error message
			isHeader,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onCurrencySelected({ currencyCode, cookies });
			notify.showConfirmation(
				strings.formatString(
					strings.SELECTOR_MODAL.CURRENCY_CHANGE,
					currencyCode,
				),
				3000,
			);
			if (isHeader) {
				setCurrencyCookie(currencyCode);

				window.location.reload();
			}
		}
	};
	getSelectionList = (currencyCodesList: any[]) => {
		const { currenciesMap } = this.props;
		return currencyCodesList.map(currencyCode =>
			getCurrencyItem(currenciesMap?.[currencyCode]),
		);
	};
	render() {
		const {
			currencyCode: currentCurrencyCode,
			deactivateModal,
			currenciesMap,
			//@ts-ignore
			geolocationCurrency,
		} = this.props;
		let currencyCodesList = Array.from(
			new Set([
				...TOP_CURRENCIES,
				...getCurrencyCodesListFromMap(currenciesMap),
			]),
		);
		if (currencyCodesList.indexOf(geolocationCurrency) !== -1) {
			//removes the geolocation currency from the current order
			currencyCodesList.splice(
				currencyCodesList.indexOf(geolocationCurrency),
				1,
			);
			currencyCodesList.unshift(geolocationCurrency);
		}

		const [topCurrencyCodesList, otherCurrencyCodesList] =
			getTopAndMoreCurrencies(currencyCodesList);

		return (
			<CurrencySelectorStyled>
				<div className='selector-header'>
					<LSpan className='select-currency'>
						{strings.SELECT_CURRENCY}
					</LSpan>
					<CloseIcon
						className='close-icon'
						onClick={deactivateModal}
					/>
				</div>
				<SelectorModal
					className='currency-selector'
					selection={currentCurrencyCode || 'USD'}
					selectionList={this.getSelectionList(topCurrencyCodesList)}
					secondarySelectionList={this.getSelectionList(
						otherCurrencyCodesList,
					)}
					onSelectionChange={this.changeCurrency}
					filterPredicateFactory={filterPredicateFactory}
					deactivateModal={deactivateModal}
					primaryListHeading={strings.POPULAR_CURRENCIES}
					secondaryListHeading={strings.MORE_CURRENCIES}
				/>
			</CurrencySelectorStyled>
		);
	}
}

const getCurrencyItem = (currency: any) => {
	if (!currency) return {};
	const { code, currencyName, localSymbol } = currency;
	const symbolString = getCurrencySymbolString(code, localSymbol);

	return {
		htmlText: (
			<>
				<span>{symbolString}</span> • {currencyName}
			</>
		),
		selectionText: `${currencyName} (${symbolString})`,
		selectionCode: code,
	};
};

const mapStateToProps = (state: any, _ownProps: any) => ({
	currenciesMap: getCurrenciesMap(state) || {},
	currencyCode: getCurrentCurrency(state),
	geolocationCurrency: getGeolocationCurrency(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	onCurrencySelected: ({ currencyCode, cookies }: any) => {
		// @ts-expect-error TS(2345): Argument of type '{ currencyCode: any; cookies: an... Remove this comment to see the full error message
		dispatch(changeCurrency({ currencyCode, cookies }));
	},
});

const CurrencySelector = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(CurrencySelectorElements),
);

export default CurrencySelector;
