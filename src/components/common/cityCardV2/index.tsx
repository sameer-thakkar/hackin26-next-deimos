import React, { type MouseEvent, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

import Image from 'Components/common/image';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';

import { CityCountryName, cityTitle, StyledCityCardContainer } from './styles';
import type { TCityCardV2Props } from './types';

const CityCard: React.FC<TCityCardV2Props> = ({
	city,
	className = '',
	pageHref = '',
	onClick,
	showDiscoverableOnly = true,
	ranking,
	sectionName,
	renderImageInServer,
}) => {
	const router = useRouter();
	const intl = useIntlAdapter();

	const handleClick = useCallback(
		(e: MouseEvent<HTMLDivElement>) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SITEMAP.CITY_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.CITY]: city?.name,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
				[ANALYTICS_PROPERTIES.CITY_CODE]: city?.cityCode,
				[ANALYTICS_PROPERTIES.SECTION]:
					sectionName ?? CITY_PAGE.NEARBY_CITIES,
			});
			if (pageHref) {
				router.push(pageHref);
			}
			onClick?.(e);
		},
		[router, onClick, pageHref, city, ranking, sectionName],
	);

	if (!city || (showDiscoverableOnly && !city?.discoverable)) return null;

	const {
		imageURL,
		displayName,
		country: { displayName: countryDisplayName },
	} = city;

	const displayText = intl.formatMessage('THINGS_TO_DO_IN_CITY', displayName);

	return (
		<StyledCityCardContainer
			onClick={handleClick}
			className='city-card-wrapper block'
		>
			<div className={`city-card-v2-wrapper ${className}`}>
				<div className='city-card'>
					<div className='city-image-wrapper'>
						<Image
							className='city-image'
							src={imageURL}
							width={180}
							height={180}
							density={2.1}
							alt={''}
							priority={renderImageInServer}
						/>
					</div>
					<div className='city-bottom-wrapper'>
						<Link
							prefetch={false}
							href={pageHref}
							aria-label={displayText}
							className={cityTitle}
						>
							{displayText}
						</Link>
						<div className='city-tag-line'>
							<CityCountryName className='city-country-name'>
								{countryDisplayName}
							</CityCountryName>
						</div>
					</div>
				</div>
			</div>
		</StyledCityCardContainer>
	);
};

export default CityCard;
