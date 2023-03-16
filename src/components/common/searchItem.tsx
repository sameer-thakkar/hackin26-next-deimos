import { useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import classNames from 'classnames';
import { getFontDetailsByLabel } from '@headout/aer';

import Image from 'Components/common/image';

import PlatformUtils from 'Utils/platformUtils';
import { truncateToWord } from 'Utils/stringUtils';

import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

import { TicketSvg } from 'Assets/svg/checkout/TicketSvg';
import { CollectionsSvg } from 'Assets/svg/feedPage/CollectionsSvg';
import { LocationSvg } from 'Assets/svg/feedPage/LocationSvg';

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4rem;
		max-width: fit-content;
	}

	&.city-link-desktop {
		padding: 0.8rem 1.6rem;
		font-size: 1rem;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	&.city-link {
		padding: 1rem 2.4rem;
		font-size: 1rem;
	}
`;

const IconContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 4.4rem;
	min-width: 4.4rem;
	height: 4.4rem;
	border: 1px solid ${colors.GREY.E2};
	background-color: ${colors.GREY.F8};
	border-radius: 0.4rem;

	svg {
		width: 1.8rem;
		height: 1.8rem;
	}
`;

const CityDescription = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	margin-left: 1.2rem;
	font-size: 1rem;

	.city-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	}

	.country-name {
		margin-top: 0.2rem;

		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const FallbackIcons = {
	city: <LocationSvg />,
	collections: <CollectionsSvg />,
	product: <TicketSvg />,
	default: <LocationSvg />,
};

const isMobile = !PlatformUtils.isDesktop();
const SearchItem = ({
	pageLinkAs,
	pageLinkHref,
	recentSearchDisplayName,
	countryAndCityDescription,
	countryName,
	recentSearchCityAndCountryName,
	displayName,
	name,
	searchType,
	imageUrl,
	rank,
	onSearchItemClick,
}) => {
	const cityLinkClasses = classNames({
		'city-link': isMobile,
		'city-link-desktop': !isMobile,
	});
	const cityNameLabel = `${truncateToWord(
		displayName || name || recentSearchDisplayName,
		75,
	)}`;
	const countryNameLabel =
		countryAndCityDescription ||
		countryName ||
		recentSearchCityAndCountryName;
	return (
		<Link as={pageLinkAs} href={pageLinkHref} passHref>
			<SearchResultLinks
				className={cityLinkClasses}
				onClick={() => onSearchItemClick({ rank, searchType })}
			>
				<IconContainer>
					<SearchItemImage
						imageUrl={imageUrl}
						alt={displayName || name}
						searchType={searchType}
					/>
				</IconContainer>
				<CityDescription className='city-description'>
					<h2 className='city-name'>{cityNameLabel}</h2>
					<h2 className='country-name'>{countryNameLabel}</h2>
				</CityDescription>
			</SearchResultLinks>
		</Link>
	);
};

const SearchItemImage = ({ imageUrl, alt, searchType }) => {
	const [error, setError] = useState(false);
	const handleImageError = () => {
		setError(true);
	};
	const isFallback = imageUrl?.includes('/fallback/');
	if (imageUrl && !error && !isFallback) {
		return (
			<Image
				className='city-image'
				src={imageUrl}
				width={44}
				height={44}
				alt={alt}
				onError={handleImageError}
				priority
			/>
		);
	} else {
		return FallbackIcons[searchType] || FallbackIcons['default'];
	}
};

export default SearchItem;
