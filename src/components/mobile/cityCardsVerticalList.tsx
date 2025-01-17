import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';

import type { TCity } from 'ReduxTypes/city';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CardListWrapper = styled.div`
	margin-bottom: 3rem;
`;

const SectionHeading = styled.h2`
	margin-bottom: 1.5rem;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
`;

const CityCardLink = styled.a<{ imageSize: string }>`
	display: flex;
	margin-bottom: 1rem;

	img {
		border-radius: 0.25rem;
		width: ${({ imageSize }) => imageSize};
		height: ${({ imageSize }) => imageSize};
		max-width: fit-content;
	}

	.city-description {
		width: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin-left: 0.75rem;
		font-size: 10px;

		.city-name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
			color: ${colors.GREY_DS.G2};
		}

		.country-name {
			margin-top: 0.25rem;
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

const onCityClick = (city: any, onCitySelected: any) => {
	const { cityCode } = city;
	onCitySelected?.({ cityCode });
};

export const CityVerticalCard = ({
	imageSize = '6rem',
	cityDetails,
	paramLang,
	onCitySelected,
	showDiscoverableOnly = true,
}: TCityVerticalCardProps) => {
	if (!cityDetails || (showDiscoverableOnly && !cityDetails?.discoverable))
		return null;
	const {
		cityCode,
		displayName,
		imageURL,
		country: { displayName: countryDisplayName },
	} = cityDetails;

	return (
		<Link
			key={cityCode}
			as={getCityUrl({ city: cityDetails, paramLang })}
			href={getCityPageHref({ city: cityDetails, paramLang })}
			passHref
			legacyBehavior
		>
			<CityCardLink
				imageSize={imageSize}
				onClick={() => onCityClick(cityDetails, onCitySelected)}
			>
				<Image
					src={imageURL}
					width={50}
					height={50}
					alt={displayName}
				/>
				<div className='city-description'>
					<h3 className='city-name'>
						{strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							displayName,
						)}
					</h3>
					<h3 className='country-name'>{countryDisplayName}</h3>
				</div>
			</CityCardLink>
		</Link>
	);
};

const renderVerticalCityCard = ({
	cityCodes,
	citiesMap,
	paramLang,
	onCitySelected,
}: any) =>
	cityCodes &&
	cityCodes.map((code: any) => {
		<CityVerticalCard
			cityDetails={citiesMap?.[code] as TCity}
			paramLang={paramLang}
			onCitySelected={onCitySelected}
		/>;
	});

type TCityCardVerticalListProps = {
	heading?: string;
	paramLang: string;
	cityCodes?: any[];
	citiesMap?: Record<string, TCity>;
	onCitySelected?: any;
};

type TCityVerticalCardProps = {
	cityDetails?: TCity;
	showDiscoverableOnly?: boolean;
	imageSize?: string;
} & TCityCardVerticalListProps;

const CityCardVerticalList = ({
	heading,
	cityCodes,
	citiesMap,
	paramLang,
	onCitySelected,
}: TCityCardVerticalListProps) => (
	<Conditional if={cityCodes && cityCodes.length > 0}>
		<CardListWrapper>
			<Conditional if={heading}>
				<SectionHeading>{heading}</SectionHeading>
			</Conditional>
			{renderVerticalCityCard({
				cityCodes,
				citiesMap,
				paramLang,
				onCitySelected,
			})}
		</CardListWrapper>
	</Conditional>
);

const mapStateToProps = (state: any, ownProps: TCityCardVerticalListProps) => ({
	paramLang: ownProps.paramLang,
	cityCodes: getDiscoverableCityCodes(state),
	citiesMap: getCitiesMap(state),
});

export default connect(mapStateToProps)(CityCardVerticalList);
