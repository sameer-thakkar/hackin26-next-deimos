import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import Image from 'Components/common/image';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const HorizontalCardWrapper = styled.div<{ $marginX?: string }>`
	display: inline-block;
	font-size: 10px;
	vertical-align: top;
	width: 8.75rem;
	margin: 0 ${({ $marginX }) => ($marginX ? $marginX : '0.375rem')};

	.city-image {
		width: 8.75rem;
		height: 8.75rem;
		object-fit: cover;
		border-radius: ${token('radii.radius.8')};
	}
`;

const ContentDescription = styled.div`
	max-width: 100%;
`;

const CityName = styled.div`
	width: 100%;
	margin: 0.5rem 0 0.25rem 0;
`;

const cityNameStyles = css({
	color: 'semantic.text.grey.2',
	whiteSpace: 'normal',
	textStyle: 'ui.label.large.heavy',
});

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
	trackingContext?: {
		onCardClick?: () => void;
	};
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
	marginX,
	trackingContext,
}: Props) => {
	const router = useRouter();

	const handleClick = () => {
		trackingContext?.onCardClick?.();
		router.push(href);
	};

	return (
		<HorizontalCardWrapper $marginX={marginX} onClick={handleClick}>
			<Image
				className='city-image'
				src={imageURL}
				width={130}
				height={130}
				density={2.1}
				alt={moreText || title}
				priority={renderImageInServer}
			/>
			<ContentDescription>
				<CityName>
					<Link prefetch={false} href={href} aria-label={title}>
						<Text className={cityNameStyles}>{title}</Text>
					</Link>
				</CityName>
				<CountryName>
					<span className='country-name'>{countryName}</span>
				</CountryName>
			</ContentDescription>
		</HorizontalCardWrapper>
	);
};

HorizontalCard.defaultProps = {
	showCityName: true,
};

export default HorizontalCard;
