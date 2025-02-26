import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';
import {
	ChevronContainer,
	HeaderContent,
	HeaderWrapper,
} from 'Components/common/hopOnHopOff/header/styles';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { ChevronBack } from 'Assets/commonSvgs';
import { Arrow } from 'Assets/svg/homePage';

import PlatformUtils from 'Utils/platformUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getLanguages,
	getProduct,
} from 'Utils/stateUtils';

const HopOnHopOffHeader = ({
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	disableStickyHeader,
}: {
	showHoHoExperimentV2?: boolean;
	showHopOnHopOffRevampExperiment?: boolean;
	disableStickyHeader?: boolean;
}) => {
	const { query, back } = useRouter();
	const { id } = query;

	const [hasScrolled, setHasScrolled] = useState(false);

	const isMobile = !PlatformUtils.isDesktop();

	const { product } = useSelector(state => {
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

	useEffect(() => {
		if (disableStickyHeader) return;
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

	return (
		<HeaderWrapper
			$isDarkHeader={!hasScrolled || showHopOnHopOffRevampExperiment}
			$showHoHoExperimentV2={showHoHoExperimentV2}
			$disableStickyHeader={disableStickyHeader}
			$showHopOnHopOffRevampExperiment={showHopOnHopOffRevampExperiment}
		>
			<Conditional if={!isMobile}>
				<HeaderContent
					$isDarkHeader={
						!hasScrolled || showHopOnHopOffRevampExperiment
					}
				>
					<div className='header-left'>
						{/* @ts-expect-error TS(2739): Type '{ forceFullyWhitewash: any; clickUrl: string... Remove this comment to see the full error message */}
						<Logo
							clickUrl='/'
							forceFullyWhitewash={
								!hasScrolled || showHopOnHopOffRevampExperiment
							}
						/>
					</div>
				</HeaderContent>
			</Conditional>
			<Conditional if={isMobile}>
				<ChevronContainer
					onClick={back}
					$showHoHoExperimentV2={showHoHoExperimentV2}
					$disableStickyHeader={disableStickyHeader}
				>
					{showHoHoExperimentV2 || disableStickyHeader ? (
						<Arrow />
					) : (
						<ChevronBack />
					)}
				</ChevronContainer>
				<Conditional if={hasScrolled}>
					<LP className='experience-name'>{name}</LP>
				</Conditional>
			</Conditional>
		</HeaderWrapper>
	);
};

export default HopOnHopOffHeader;
