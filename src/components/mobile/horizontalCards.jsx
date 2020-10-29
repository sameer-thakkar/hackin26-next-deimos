/* Node Modules */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import Link from 'next/link';

/* Components */
import Image from '../common/lazyImage';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const HorizontalCardWrapper = styled.div`
	display: inline-block;
	font-size: 10px;
	vertical-align: top;
	width: 13em;
	margin: 0 0.6em;
	.city-image {
		width: 13em;
		height: 13em;
		object-fit: cover;
		border-radius: 0.4em;
	}
`;

const ContentDescription = styled.div`
	max-width: 100%;
`;

const CityName = styled.div`
	width: 100%;
	margin: 0.4em 0;
	.city-name {
		font-size: 1.5em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['44']};
		line-height: 1.4em;
	}
`;

const CountryName = styled.div`
	width: 100%;
	.country-name {
		white-space: normal;
		font-size: 1.2em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['66']};
		line-height: 1em;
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
					url={imageURL}
					width={130}
					height={130}
					alt={moreText || title}
					render={renderImageInServer}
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
	title: PropTypes.string.isRequired,
	imageURL: PropTypes.string.isRequired,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
	moreText: PropTypes.string,
	renderImageInServer: PropTypes.bool,
};

HorizontalCards.defaultProps = {
	showCityName: true,
};

export default HorizontalCards;
