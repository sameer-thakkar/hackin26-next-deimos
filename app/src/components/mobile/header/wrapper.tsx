'use client';

import { useEffect, useState } from 'react';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import type { TLanguages } from 'app/src/api/language';

import { cx } from '@headout/pixie/css';

import Logo from '../../common/logo';

import HeaderContent from './headerContent';
import { headerFirstHalf, headerRecipe, headerRow } from './styles';

type TProps = {
	host: string;
	languages: TLanguages;
	currencies: TCurrencies;
	geoLocationCurrency: TCurrency | null;
};

const HeaderWrapper = ({
	host,
	languages,
	currencies,
	geoLocationCurrency,
}: TProps) => {
	const [isAtTop, setIsAtTop] = useState(true);
	// TODO: handle this for the respective pages.
	const [transparentBar, _setTransparentBar] = useState(false);

	useEffect(() => {
		const checkIfAtTop = () => {
			if (window.scrollY <= 0) {
				setIsAtTop(true);
			} else if (window.scrollY > 0 && isAtTop) {
				setIsAtTop(false);
			}
		};
		window.addEventListener('scroll', checkIfAtTop);

		return () => window.removeEventListener('scroll', checkIfAtTop);
	}, [isAtTop]);

	return (
		<header
			className={cx(
				headerRecipe({
					atTop: !!isAtTop,
					transparentBg: !!transparentBar,
					pageType: 'default',
				}),
				'mobile-header',
			)}
		>
			<div className={headerRow}>
				<div className={cx(headerFirstHalf, 'confirmation-header')}>
					<Logo
						host={host}
						forceFullyWhitewash={transparentBar}
						clickUrl='/'
						linkProps={{ className: 'logo-wrapper' }}
						shouldUnsetWidth
					/>
				</div>
				<HeaderContent
					host={host}
					transparentBar={!!transparentBar}
					languages={languages}
					currencies={currencies}
					geoLocationCurrency={geoLocationCurrency}
				/>
			</div>
		</header>
	);
};

export default HeaderWrapper;
