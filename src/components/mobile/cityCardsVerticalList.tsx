
import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CardListWrapper = styled.div`
	margin-bottom: 4.8em;
`;

const SectionHeading = styled.h2`
	margin-bottom: 2.4rem;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
`;

const CityCardLink = styled.a`
	display: flex;
	margin-bottom: 1.6rem;

	img {
		border-radius: 0.4em;
		width: 6rem;
		height: 6rem;
		max-width: fit-content;
	}

	.city-description {
		width: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin-left: 1.2em;
		font-size: 10px;

		.city-name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
			color: ${colors.GREY_DS.G2};
		}

		.country-name {
			margin-top: 0.4rem;
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

const onCityClick = (city: any, onCitySelected: any) => {
	const { cityCode } = city;
	onCitySelected({ cityCode });
};

const renderVerticalCityCard = ({
	cityCodes,
	citiesMap,
	params,
	onCitySelected,
}: any) =>
	cityCodes &&
	cityCodes.map((code: any) => {
		const cityDetails = citiesMap && citiesMap?.[code];
		if (!cityDetails || !cityDetails?.discoverable) return null;
		const {
			cityCode,
			displayName,
			imageURL,
			country: { displayName: countryDisplayName },
		} = cityDetails;
		const { lang } = params;
		return (
			<Link
				key={cityCode}
				as={getCityUrl({ city: cityDetails, paramLang: lang })}
				href={getCityPageHref({ city: cityDetails, paramLang: lang })}
				passHref
			>
				<CityCardLink
					onClick={() => onCityClick(cityDetails, onCitySelected)}
				>
					<Image
						src={imageURL}
						width={50}
						height={50}
						alt={displayName}
					/>
					<div className='city-description'>
						<h3 className='city-name'>{displayName}</h3>
						<h3 className='country-name'>{countryDisplayName}</h3>
					</div>
				</CityCardLink>
			</Link>
		);
	});

type CityCardVerticalListProps = {
	heading?: string;
	params?: any;
	cityCodes?: any[];
	citiesMap?: any[];
	onCitySelected?: any;
};

const CityCardVerticalList = ({
	heading,
	cityCodes,
	citiesMap,
	params,
	onCitySelected,
}: CityCardVerticalListProps) => (
	<Conditional if={cityCodes && cityCodes.length > 0}>
		<CardListWrapper>
			<Conditional if={heading}>
				<SectionHeading>{heading}</SectionHeading>
			</Conditional>
			{renderVerticalCityCard({
				cityCodes,
				citiesMap,
				params,
				onCitySelected,
			})}
		</CardListWrapper>
	</Conditional>
);

export default CityCardVerticalList;
