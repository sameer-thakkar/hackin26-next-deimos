import React, { type MouseEvent, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

import Image from 'Components/common/image';

import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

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
}) => {
	const router = useRouter();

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
		[router, onClick, pageHref, city, ranking],
	);

	if (!city || (showDiscoverableOnly && !city?.discoverable)) return null;

	const {
		imageURL,
		displayName,
		country: { displayName: countryDisplayName },
	} = city;

	const displayText = strings.formatString(
		strings.THINGS_TO_DO_IN_CITY,
		displayName,
	);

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
						/>
					</div>
					<div className='city-bottom-wrapper'>
						<Link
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
