import { useSelector } from 'react-redux';
import Link from 'next/link';

import {
	StyledCitySitemapNonDiscoverableSectionWrapper,
	StyledNonDiscoverableCityItem,
} from 'Containers/common/citySitemap/citySitemapNonDiscoverableSection/styles';
import type {
	TCitiesSitemapNonDiscoverableSectionProps,
	TNonDiscoverableCityItemProps,
} from 'Containers/common/citySitemap/interface';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCityUrl } from 'Utils/cityUtils';
import {
	getCitiesMap,
	getCurrentLanguageCode,
	getNonDiscoverableCityCodesByParams,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const NonDiscoverableCityItem = ({ city }: TNonDiscoverableCityItemProps) => {
	const { displayName, country } = city;
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const url = getCityUrl({ city, paramLang: lang });

	return (
		<Link href={url} passHref legacyBehavior>
			<StyledNonDiscoverableCityItem>
				<LH3 className='heading-text'>
					{strings.formatString(
						strings.THINGS_TO_DO_IN_CITY,
						displayName,
					)}
				</LH3>
				<LSpan className='subheading-text'>{country.displayName}</LSpan>
			</StyledNonDiscoverableCityItem>
		</Link>
	);
};

const CitySitemapNonDiscoverableSection = ({
	urlParams,
}: TCitiesSitemapNonDiscoverableSectionProps) => {
	const nonDiscoverableCityCodes = useSelector(state =>
		getNonDiscoverableCityCodesByParams(state, urlParams),
	);
	const citiesMap = useSelector(state => getCitiesMap(state));

	return (
		<StyledCitySitemapNonDiscoverableSectionWrapper>
			<div className='content-wrapper'>
				<LH2 className='heading'>{strings.NEXT_ON_THE_MAP}</LH2>
				<div className='non-discoverable-cities-grid'>
					{nonDiscoverableCityCodes.map((cityCode: string) => (
						<NonDiscoverableCityItem
							key={`non-discoverable-${cityCode}`}
							city={citiesMap[cityCode]}
						/>
					))}
				</div>
			</div>
		</StyledCitySitemapNonDiscoverableSectionWrapper>
	);
};

export default CitySitemapNonDiscoverableSection;
