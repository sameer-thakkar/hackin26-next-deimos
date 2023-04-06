import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Image from 'Components/common/image';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

type OwnProps = {
	title?: string;
	imageURL?: string;
	className?: string;
	clickUrl?: string;
	moreText?: string;
	renderImageInServer?: boolean;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof HorizontalCard.defaultProps;

// @ts-expect-error TS(7022): 'HorizontalCard' implicitly has type 'any' because... Remove this comment to see the full error message
const HorizontalCard = ({
	moreText,
	title,
	href,
	imageURL,
	renderImageInServer,
	countryName,
}: Props) => (
	<Link prefetch={false} href={href}>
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

HorizontalCard.defaultProps = {
	showCityName: true,
};

export default HorizontalCard;
