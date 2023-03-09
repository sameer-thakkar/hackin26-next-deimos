import { changeCurrency } from 'Actions/currency';
import { COOKIE, CURRENCY_CODES } from 'Constants/constants';
import Cookies from 'nookies';

import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getCurrenciesMap, getGeolocationCurrency } from 'Utils/stateUtils';
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPickerItem = styled.div<{ $isActive: boolean }>`
	padding: 0.8rem;
	width: 100%;
	max-width: 230px;
	overflow: hidden;
	border-radius: 4px;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}

	color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	background-color: ${({ $isActive }) => $isActive && colors.GREY.FLOATING};

	display: flex;
	align-items: center;
	gap: 4px;
	white-space: nowrap;
	min-height: 3.6rem;
	&:hover {
		background-color: ${colors.GREY_DS.G8};
	}
`;
const StyledGridContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr 1fr 1fr;
	column-gap: 4px;
`;
const StyledGridCol = styled.div`
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	gap: 4px;
`;

const CurrencyPickerList = props => {
	const {
		currenciesMap,
		geolocationCurrency,
		currencyCode: currentCurrencyCode,
		onCurrencySelected,
		onChange,
	} = props;
	let currencyCodesList;

	currencyCodesList = Array.from(
		new Set([
			currentCurrencyCode,
			...CURRENCY_CODES,
			...Object.keys(currenciesMap),
		]),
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

	const onCurrencyChangeClick = currencyCode => {
		if (currentCurrencyCode !== currencyCode) {
			onCurrencySelected({ currencyCode });
			if (onChange) onChange();
		}
	};
	const medianRowCount = Math.floor(currencyCodesList.length / 3);
	let extraRows = currencyCodesList.length % 3; //1,2
	const col1 = extraRows ? medianRowCount + extraRows-- : medianRowCount;
	const col2 = extraRows ? medianRowCount + extraRows-- : medianRowCount;
	const col3 = medianRowCount;

	const getCurrencyCol = (currencyCode, index) => {
		const currency = currenciesMap?.[currencyCode];
		if (!currency) return null;
		const { code, currencyName, localSymbol } = currency;
		const symbolString =
			code.trim() === localSymbol.trim()
				? code.trim()
				: `${code.trim()} ${localSymbol.trim()}`;

		return (
			<StyledPickerItem
				$isActive={code === currentCurrencyCode}
				key={index}
				onClick={() => onCurrencyChangeClick(code)}
			>
				<b>{symbolString} • </b>
				{currencyName}
			</StyledPickerItem>
		);
	};

	return (
		<StyledGridContainer>
			<StyledGridCol>
				{currencyCodesList.slice(0, col1).map(getCurrencyCol)}
			</StyledGridCol>
			<StyledGridCol>
				{currencyCodesList.slice(col1, col1 + col2).map(getCurrencyCol)}
			</StyledGridCol>
			<StyledGridCol>
				{currencyCodesList
					.slice(col1 + col2, col1 + col2 + col3)
					.map(getCurrencyCol)}
			</StyledGridCol>
		</StyledGridContainer>
	);
};

const mapStateToProps = state => {
	const currenciesMap = getCurrenciesMap(state) || {};
	return {
		currenciesMap,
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

const CurrencyPicker = connect(
	mapStateToProps,
	mapDispatchToProps,
)(CurrencyPickerList);

export default CurrencyPicker;
