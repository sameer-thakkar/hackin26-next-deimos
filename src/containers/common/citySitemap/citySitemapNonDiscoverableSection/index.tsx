import Link from 'next/link';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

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
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const NonDiscoverableCityItem = ({
	city,
	lang,
}: TNonDiscoverableCityItemProps & { lang: string }) => {
	const intl = useIntlAdapter();
	const { displayName, country } = city;
	const url = getCityUrl({ city, paramLang: lang });

	return (
		<Link prefetch={false} href={url} passHref legacyBehavior>
			<StyledNonDiscoverableCityItem>
				<LH3 className='heading-text'>
					{intl.formatMessage('THINGS_TO_DO_IN_CITY', displayName)}
				</LH3>
				<LSpan className='subheading-text'>{country.displayName}</LSpan>
			</StyledNonDiscoverableCityItem>
		</Link>
	);
};

const CitySitemapNonDiscoverableSection = ({
	nonDiscoverableCityCodes,
	lang,
}: TCitiesSitemapNonDiscoverableSectionProps) => {
	const intl = useIntlAdapter();
	const citiesMap = useZStore(getZCitiesMap);

	return (
		<StyledCitySitemapNonDiscoverableSectionWrapper>
			<div className='content-wrapper'>
				<LH2 className='heading'>{intl.t('NEXT_ON_THE_MAP')}</LH2>
				<div className='non-discoverable-cities-grid'>
					{nonDiscoverableCityCodes
						.filter((cityCode: string) =>
							Boolean(citiesMap[cityCode]),
						)
						.map((cityCode: string) => (
							<NonDiscoverableCityItem
								key={`non-discoverable-${cityCode}`}
								city={citiesMap[cityCode]}
								lang={lang}
							/>
						))}
				</div>
			</div>
		</StyledCitySitemapNonDiscoverableSectionWrapper>
	);
};

export default CitySitemapNonDiscoverableSection;
