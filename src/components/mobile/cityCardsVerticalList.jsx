/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Link from 'next/link';

/* Components/Containers */
import LazyImage from 'Components/common/lazyImage';

/* Utilities */
import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';

/* Styled Components */
const CardListWrapper = styled.div`
	margin-bottom: 4.8em;
`;

const SectionHeading = styled.h2`
	margin-bottom: 0.8em;
	font-size: 2em;
	font-family: ${fonts.GRAPHIK};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	color: ${colors.GREY['44']};
	line-height: 1.4em;
`;

const CityCardLink = styled.a`
	display: flex;
	margin-bottom: 1.14em;
	img {
		border-radius: 0.4em;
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
			font-size: 1.5em;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};
			line-height: 1.067em;
		}
		.country-name {
			margin-top: 0.5em;
			font-size: 1.2em;
			font-family: ${fonts.AVENIR};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['66']};
			line-height: 1em;
		}
	}
`;

const onCityClick = (city, onCitySelected) => {
	const { cityCode } = city;
	onCitySelected({ cityCode });
};

const renderVerticalCityCard = ({
	cityCodes,
	citiesMap,
	params,
	onCitySelected,
}) =>
	cityCodes &&
	cityCodes.map(code => {
		const cityDetails = citiesMap && citiesMap.get(code);
		if (!cityDetails) return null;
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
			>
				<CityCardLink
					onClick={() => onCityClick(cityDetails, onCitySelected)}
				>
					<LazyImage
						url={imageURL}
						width={50}
						height={50}
						alt={displayName}
						render={false}
					/>
					<div className='city-description'>
						<h2 className='city-name'>{displayName}</h2>
						<h2 className='country-name'>{countryDisplayName}</h2>
					</div>
				</CityCardLink>
			</Link>
		);
	});

const CityCardVerticalList = ({
	heading,
	cityCodes,
	citiesMap,
	params,
	onCitySelected,
}) => (
	<Conditional if={cityCodes && cityCodes.size > 0}>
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

CityCardVerticalList.propTypes = {
	heading: PropTypes.string,
	params: PropTypes.object,
	cityCodes: PropTypes.array,
	citiesMap: PropTypes.array,
};

export default CityCardVerticalList;
