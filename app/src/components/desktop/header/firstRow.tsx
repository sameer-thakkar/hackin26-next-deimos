'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TLanguage, TLanguages } from 'app/src/api/language';
import { useAtomValue } from 'jotai';

import Conditional from 'Components/common/conditional';

import { domainAtom } from 'State/atoms/domain';
import { languageAtom } from 'State/atoms/language';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { SEARCH_LOCATION } from 'Constants/constants';

import Logo from '../../common/logo';
import LanguageCurrencySelector from '../languageCurrencySelector';

import HelpButton from './helpButton';
import HeaderLoginBox from './loginBox';
import { headerRightWrapper } from './styles';

const UniversalSearch = dynamic(() => import('../universalSearch'));

type TProps = {
	host: string;
	languages: TLanguages;
	currencies: TCurrencies;
	geolocationCurrency: TCurrency | null;
};

const HeaderFirstRow = ({
	host,
	languages,
	currencies,
	geolocationCurrency,
}: TProps) => {
	const pathName = usePathname() || '';
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;
	const { showSearch } = useAtomValue(domainAtom) as TDomainConfig;

	// TODO: Handle this for respective pages
	const [transparentBar, _setTransparentBar] = useState(false);

	const isAppTicketsPage = doesCurrentRouteIncludeString('/apps', pathName);
	const isDarkPurpleBg = isAppTicketsPage;
	const shouldShowSearchStrip =
		!transparentBar &&
		showSearch &&
		!doesCurrentRouteIncludeString('/audio-guide', pathName) &&
		!isDarkPurpleBg;

	return (
		<>
			<Logo
				host={host}
				forceFullyWhitewash={transparentBar}
				clickUrl={'/'}
			/>

			<Conditional if={shouldShowSearchStrip}>
				<UniversalSearch searchLocation={SEARCH_LOCATION.TOP} />
			</Conditional>

			<div className={headerRightWrapper}>
				<LanguageCurrencySelector
					host={host}
					languageCode={lang}
					languages={languages}
					currencies={currencies}
					geolocationCurrency={geolocationCurrency}
					isDarkPurpleBg={isDarkPurpleBg}
					isTransparentHeader={transparentBar}
				/>
				<HelpButton />
				{!isAppTicketsPage && (
					<HeaderLoginBox
						host={host}
						secondaryButton={transparentBar || isDarkPurpleBg}
					/>
				)}
			</div>
		</>
	);
};

export default HeaderFirstRow;
