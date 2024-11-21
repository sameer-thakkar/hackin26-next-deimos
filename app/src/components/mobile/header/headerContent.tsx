'use client';

import { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import type { TLanguages } from 'app/src/api/language';
import { doesPathContainsString } from 'app/src/utils/url';
import { useAtomValue } from 'jotai';

import Conditional from 'Components/common/conditional';

import { GlobeIcon } from 'Assets/svg/header/GlobeIcon';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { appAtom } from 'State/atoms/app';
import { currencyAtom } from 'State/atoms/currency';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import { trackEvent } from 'Utils/analytics';
import { checkIfErrorPage, checkIfStudentDiscountPage } from 'Utils/gen';
import { searchInputFocusHandler } from 'Utils/searchUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';

import UniversalSearch from '../universalSearch';

import {
	descriptionIcon,
	elementText,
	headerElementSection,
	headerSecondHalf,
} from './styles';

const LanguageSelectorModal = dynamic(() => import('./languageSelectorModal'));
const CurrencySelectorModal = dynamic(() => import('./currencySelectorModal'));

type TProps = {
	host: string;
	languages: TLanguages;
	currencies: TCurrencies;
	geoLocationCurrency: TCurrency | null;
	transparentBar: boolean;
};

const HeaderContent = ({
	host,
	languages,
	currencies,
	geoLocationCurrency,
	transparentBar,
}: TProps) => {
	const pathName = usePathname() as string;
	const dictionary = useAtomValue(dictionaryAtom);
	const { currentPage } = useAtomValue(appAtom);
	const currentLanguage = useAtomValue(languageAtom);
	const currentCurrerncy = useAtomValue(currencyAtom) as TCurrency;
	const [activeModal, setActiveModal] = useState<string>('');

	const showHeaderLanguageOnly = () => {
		return doesPathContainsString({
			path: pathName,
			stringToCheck: 'audio-guide',
		});
	};

	const searchIconClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: SEARCH_LOCATION.TOP,
		});

		const searchInput = document.getElementById(UNIVERSAL_SEARCH_ID);
		if (!searchInput) return;

		window.document.body.style.overflow = 'hidden';
		setActiveModal(PROFILE_PAGE_MODAL.SEARCH);
		searchInputFocusHandler({ searchInput, timeout: 220 });
	};

	const changeLanguageOnClick = () => {
		setActiveModal(PROFILE_PAGE_MODAL.LANGUAGE);
		window.document.body.style.overflow = 'hidden';
	};

	const changeCurrencyOnClick = () => {
		setActiveModal(PROFILE_PAGE_MODAL.CURRENCY);
		window.document.body.style.overflow = 'hidden';
	};

	const deactivateModal = () => {
		setActiveModal('');
		window.document.body.style.overflow = 'auto';
	};

	useEffect(() => {
		return () => {
			window.document.body.style.overflow = 'auto';
			setActiveModal('');
		};
	}, []);

	const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);
	const isErrorPage = checkIfErrorPage(currentPage);
	const currency = currentCurrerncy?.code;
	const currencyLocalSymbol = currentCurrerncy?.localSymbol || '$';

	return (
		<>
			<div className={headerSecondHalf}>
				<Conditional
					if={!isStudentDiscountPage && !showHeaderLanguageOnly()}
				>
					<button
						className={headerElementSection({
							searchIcon: true,
						})}
						onClick={searchIconClicked}
					>
						<SearchIcon
							stroke={!transparentBar && colors.GREY_DS.G2}
							role='img'
							aria-label={dictionary.CITY_SEARCH_PAGE.HEADING}
						/>
					</button>
				</Conditional>

				<button
					className={headerElementSection({
						whiteText: transparentBar,
					})}
					onClick={changeLanguageOnClick}
				>
					<Conditional
						if={
							!isErrorPage &&
							(!isStudentDiscountPage || showHeaderLanguageOnly())
						}
					>
						<GlobeIcon
							isMobile={true}
							className={descriptionIcon}
							stroke={transparentBar && colors.WHITE}
							role='img'
							aria-label={dictionary.LANGUAGE}
						/>
						<span
							className={elementText({
								whiteText: transparentBar,
							})}
						>
							{currentLanguage?.code.toUpperCase()}
						</span>
					</Conditional>
				</button>

				<Conditional
					if={!isStudentDiscountPage && !showHeaderLanguageOnly()}
				>
					<button
						className={headerElementSection({
							whiteText: transparentBar,
						})}
						onClick={changeCurrencyOnClick}
					>
						<span
							className={elementText({
								noMargin: true,
								isCurrencyLocalSymbol: true,
								whiteText: transparentBar,
							})}
						>
							{currencyLocalSymbol}
						</span>
						<Conditional
							if={currencyLocalSymbol.trim() !== currency.trim()}
						>
							<span
								className={elementText({
									whiteText: transparentBar,
								})}
							>
								{currency}
							</span>
						</Conditional>
					</button>
				</Conditional>
			</div>

			{!isErrorPage &&
				(!isStudentDiscountPage || showHeaderLanguageOnly()) && (
					<LanguageSelectorModal
						host={host}
						languages={languages}
						activeModal={activeModal}
						deactivateModal={deactivateModal}
					/>
				)}
			{!isStudentDiscountPage && (
				<CurrencySelectorModal
					currencies={currencies}
					geoLocationCurrency={geoLocationCurrency}
					activeModal={activeModal}
					deactivateModal={deactivateModal}
				/>
			)}
			<Suspense fallback={null}>
				<UniversalSearch
					activeModal={activeModal}
					visible={activeModal === PROFILE_PAGE_MODAL.SEARCH}
					onClose={deactivateModal}
				/>
			</Suspense>
		</>
	);
};

export default HeaderContent;
