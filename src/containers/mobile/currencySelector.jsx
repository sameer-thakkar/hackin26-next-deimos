/* Node Dependencies */
import React from 'react';
import Cookies from 'nookies';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

/* Components */
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';
import LSpan from 'Components/common/localizedTags/localizedSpan';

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

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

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
		currencyCodesList = [
			...new Set([...CURRENCY_CODES, ...Object.keys(currenciesMap)]),
		];
		if (currencyCodesList.indexOf(geolocationCurrency) !== -1) {
			currencyCodesList.splice(
				currencyCodesList.indexOf(geolocationCurrency),
				1,
			);
		}
		currencyCodesList.unshift(geolocationCurrency);
		return currencyCodesList.map(currencyCode => {
			const currency = currenciesMap?.[currencyCode];
			if (!currency) return {};
			const { code, currencyName, localSymbol } = currency;
			const symbolString =
				code.trim() === localSymbol.trim()
					? code.trim()
					: `${code.trim()} ${localSymbol.trim()}`;

			return {
				htmlText: (
					<>
						<span>{symbolString}</span> • {currencyName}
					</>
				),
				selectionText: `${currencyName} (${symbolString})`,
				selectionCode: code,
			};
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
		const { currencyCode: currentCurrencyCode, deactivateModal } =
			this.props;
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
					selectionList={this.getSelectionList()}
					onSelectionChange={this.changeCurrency}
					filterPredicate={filterPredicateFactory()}
					deactivateModal={deactivateModal}
				/>
			</CurrencySelectorStyled>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	currenciesMap: getCurrenciesMap(state) || {},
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
