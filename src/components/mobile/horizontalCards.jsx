/* Node Modules */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Image from 'Components/common/image';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const HorizontalCardWrapper = styled.div`
	display: inline-block;
	font-size: 10px;
	vertical-align: top;
	width: 14em;
	margin: 0 0.6em;

	.city-image {
		width: 14em;
		height: 14em;
		object-fit: cover;
		border-radius: 0.4em;
	}
`;

const ContentDescription = styled.div`
	max-width: 100%;
`;

const CityName = styled.div`
	width: 100%;
	margin: 0.8rem 0 0.4rem 0;

	.city-name {
		color: ${colors.GREY['44']};
		white-space: normal;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	}
`;

const CountryName = styled.div`
	width: 100%;

	.country-name {
		white-space: normal;
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const HorizontalCards = ({
	moreText,
	title,
	clickUrl,
	imageURL,
	renderImageInServer,
	hrefPage,
	countryName,
}) => (
	<Link prefetch={false} as={clickUrl} href={hrefPage}>
		<a>
			<HorizontalCardWrapper>
				<Image
					className='city-image'
					src={imageURL}
					width={130}
					height={130}
					alt={moreText || title}
					priority={renderImageInServer}
				/>
				<ContentDescription>
					<CityName>
						<span className='city-name'>{title}</span>
					</CityName>
					<CountryName>
						<span className='country-name'>{countryName}</span>
					</CountryName>
				</ContentDescription>
			</HorizontalCardWrapper>
		</a>
	</Link>
);

HorizontalCards.propTypes = {
	title: PropTypes.string,
	imageURL: PropTypes.string,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
	moreText: PropTypes.string,
	renderImageInServer: PropTypes.bool,
};

HorizontalCards.defaultProps = {
	showCityName: true,
};

export default HorizontalCards;
