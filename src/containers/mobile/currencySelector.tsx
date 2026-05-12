import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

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
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { changeCurrency } from 'Actions/currency';

import { TOP_CURRENCIES } from 'Constants/constants';

import TYPE_LABELS from 'Static/typography/labels';

const CurrencySelectorStyled = styled.div`
	height: 100%;
	padding-top: 1.25rem;

	.selector-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 1.5rem;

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
	intl: TIntlAdapter;
};

class CurrencySelectorElements extends React.Component<CurrencySelectorElementsProps> {
	changeCurrency = (currencyCode: any) => {
		const {
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			cookies,
			// @ts-expect-error TS(2339): Property 'isHeader' does not exist on type 'Readon... Remove this comment to see the full error message
			isHeader,
			intl,
		} = this.props;
		if (currentCurrencyCode !== currencyCode) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onCurrencySelected({ currencyCode, cookies });
			notify.showConfirmation({
				text: intl.formatMessage(
					'SELECTOR_MODAL.CURRENCY_CHANGE',
					currencyCode,
				),
				timeout: 3000,
			});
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
			intl,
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
						{intl.t('SELECT_CURRENCY')}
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
					primaryListHeading={intl.t('POPULAR_CURRENCIES')}
					secondaryListHeading={intl.t('MORE_CURRENCIES')}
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

const CurrencySelectorWithIntl = (
	props: Omit<CurrencySelectorElementsProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <CurrencySelectorElements {...props} intl={intl} />;
};

const ConnectedCurrencySelector = connect(
	mapStateToProps,
	mapDispatchToProps,
)(CurrencySelectorWithIntl);

const CurrencySelector = withCookies(ConnectedCurrencySelector);

export default CurrencySelector;
