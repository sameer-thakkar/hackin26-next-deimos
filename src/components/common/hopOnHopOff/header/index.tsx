import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';

import Logo from 'Containers/common/logo';
import { DropdownContainer } from 'Containers/desktop/header';

import Conditional from 'Components/common/conditional';
import {
	ChevronContainer,
	HeaderContent,
	HeaderWrapper,
} from 'Components/common/hopOnHopOff/header/styles';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LanguageCurrencyPicker from 'Components/desktop/languageCurrencySelector/languageCurrencyPicker';

import { ChevronBack } from 'Assets/commonSvgs';
import { Arrow } from 'Assets/svg/homePage';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getLanguages,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

const RedirectToLandingPage = (tgid: number) => {
	if (
		typeof window !== 'undefined' &&
		window.location.href.includes('hop-on-hop-off')
	) {
		if ([3436, 7677].includes(tgid)) {
			Router.push(
				'https://www.hop-on-hop-off-tickets.com/barcelona-bus-tours/',
			);
		} else if (
			[2895, 9774, 26765, 10883, 25082, 26767, 26369].includes(tgid)
		) {
			Router.push(
				'https://www.hop-on-hop-off-tickets.com/paris-bus-tours/',
			);
		} else if (
			[25706, 27327, 9649, 27397, 15898, 10321, 10297, 9646].includes(
				tgid,
			)
		) {
			Router.push(
				'https://www.hop-on-hop-off-tickets.com/rome-bus-tours/',
			);
		} else if (
			[
				27299, 27439, 24018, 26623, 9907, 4851, 7312, 28235, 19791,
				9883,
			].includes(tgid)
		) {
			Router.push(
				'https://www.hop-on-hop-off-tickets.com/london-bus-tours/',
			);
		} else {
			Router.push('https://www.hop-on-hop-off-tickets.com/');
		}
	} else {
		Router.back();
	}
};

const HopOnHopOffHeader = ({
	showHoHoExperimentV2,
}: {
	showHoHoExperimentV2?: boolean;
}) => {
	const { query, pathname, asPath } = useRouter();
	const { lang: paramLang, id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const [hasScrolled, setHasScrolled] = useState(false);
	const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
	const pickerRef = useRef(null);

	const isMobile = !PlatformUtils.isDesktop();

	const {
		languageCode,
		currencyCode,
		product,
		languageMap,
		citiesMap,
		currentCityCode,
	} = useSelector(state => {
		return {
			languageCode: getCurrentLanguageCode(state),
			currencyCode: getCurrentCurrency(state),
			product: getProduct(state, id),
			languageMap: getLanguages(state),
			citiesMap: getCitiesMap(state),
			currentCityCode: getCurrentCityCode(state),
		};
	});
	const { name } = product;

	const languageText =
		languageMap.find(({ code }: { code: any }) => code === languageCode)
			?.displayName || strings.LANGUAGE;
	const currency =
		currencyCode ||
		citiesMap?.[currentCityCode]?.country?.currency?.code ||
		'USD';

	useEffect(() => {
		const checkIfScrolled = () => {
			if (window.scrollY > 20) {
				setHasScrolled(true);
			} else {
				setHasScrolled(false);
			}
		};
		window.addEventListener('scroll', checkIfScrolled, { passive: true });

		return () => {
			window.removeEventListener('scroll', checkIfScrolled);
		};
	}, []);

	const toggleLanguageDropdown = () => {
		setShowLanguageDropdown(!showLanguageDropdown);
	};
	useCaptureClickOutside(pickerRef, () => setShowLanguageDropdown(false));

	return (
		<HeaderWrapper
			$isDarkHeader={!hasScrolled}
			$showHoHoExperimentV2={showHoHoExperimentV2}
		>
			<Conditional if={!isMobile}>
				<HeaderContent $isDarkHeader={!hasScrolled}>
					<div className='header-left'>
						{/* @ts-expect-error TS(2739): Type '{ forceFullyWhitewash: any; clickUrl: string... Remove this comment to see the full error message */}
						<Logo clickUrl='/' forceFullyWhitewash={!hasScrolled} />
					</div>
					<div className='header-right' ref={pickerRef}>
						<button
							className='elementText'
							onClick={toggleLanguageDropdown}
						>
							{languageText} / {currency}
						</button>

						<DropdownContainer className='currency-language-selector'>
							<Conditional if={showLanguageDropdown}>
								<LanguageCurrencyPicker
									location={location}
									paramLang={paramLang}
									languageCode={languageCode}
									currencyCode={currency}
									onCloseModal={() => {}}
								/>
							</Conditional>
						</DropdownContainer>
					</div>
				</HeaderContent>
			</Conditional>
			<Conditional if={isMobile}>
				<ChevronContainer
					onClick={() => RedirectToLandingPage(Number(id))}
					$showHoHoExperimentV2={showHoHoExperimentV2}
				>
					{showHoHoExperimentV2 ? <Arrow /> : <ChevronBack />}
				</ChevronContainer>
				<Conditional if={hasScrolled}>
					<LP className='experience-name'>{name}</LP>
				</Conditional>
			</Conditional>
		</HeaderWrapper>
	);
};

export default HopOnHopOffHeader;
