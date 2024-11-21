'use client';

import React, { useRef, useState } from 'react';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import type { TLanguage, TLanguages } from 'app/src/api/language';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import { currencyAtom } from 'State/atoms/currency';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import { dropdownContainer, headerElementSection } from '../header/styles';

import CurrencySelector from './currencySelector';
import LanguageSelector from './languageSelector';
import { container, heading, pickerContainer } from './styles';

type TProps = {
	host: string;
	languageCode: string;
	isTransparentHeader: boolean;
	isDarkPurpleBg: boolean;
	currencies: TCurrencies;
	geolocationCurrency: TCurrency | null;
	languages: TLanguages;
};

const LanguageCurrencySelector = ({
	host,
	languages,
	currencies,
	geolocationCurrency,
	languageCode,
	isTransparentHeader,
	isDarkPurpleBg,
}: TProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const { displayName: languageDisplayName } = useAtomValue(
		languageAtom,
	) as TLanguage;
	const { code: currencyCode } = useAtomValue(currencyAtom) as TCurrency;

	const pickerRef = useRef(null);
	const [showDropdown, setShowDropdown] = useState(false);

	const elementSectionStyles = headerElementSection({
		whiteText: isTransparentHeader || isDarkPurpleBg,
		selected: showDropdown,
	});

	const onShowSelector = () => {
		setShowDropdown(true);
	};

	const onHideSelector = () => {
		if (showDropdown) {
			setShowDropdown(false);
		}
	};

	useCaptureClickOutside(pickerRef, onHideSelector);

	return (
		<div
			className={cx(
				elementSectionStyles.section,
				showDropdown ? 'selected' : '',
			)}
		>
			<button
				className={elementSectionStyles.text}
				onClick={onShowSelector}
				data-qa-marker={'language-currency-selector'}
			>
				{languageDisplayName} / {currencyCode}
			</button>
			<div
				ref={pickerRef}
				className={cx(
					dropdownContainer,
					'currency-language-selector',
					showDropdown ? '' : 'hidden',
				)}
			>
				<div className={container}>
					<div
						className={cx(pickerContainer, 'first-col')}
						data-qa-marker={'language-selector'}
					>
						<h3 className={heading}>{dictionary.LANGUAGE}</h3>
						<LanguageSelector
							host={host}
							languageCode={languageCode}
							languages={languages}
							onLanguageChange={onHideSelector}
						/>
					</div>
					<div
						className={cx(pickerContainer, 'second-col')}
						data-qa-marker={'currency-selector'}
					>
						<CurrencySelector
							currencies={currencies}
							geolocationCurrency={geolocationCurrency}
							onChange={onHideSelector}
							currentCurrencyCode={currencyCode}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default LanguageCurrencySelector;
