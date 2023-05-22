import { useState } from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { TicketSvg } from 'Assets/svg/checkout/TicketSvg';
import { CollectionsSvg } from 'Assets/svg/feedPage/CollectionsSvg';
import { LocationSvg } from 'Assets/svg/feedPage/LocationSvg';
import { StackedCardSvg } from 'Assets/svg/feedPage/StackedCardSvg';

import { SEARCH_ENTITY_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';

const MainContainer = styled.div`
	position: relative;
`;

const IconContainer = styled.div<{
	$showStackedCards?: boolean;
	$isFallback?: boolean;
}>`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 4.2rem;
	min-width: 4.2rem;
	height: 4.2rem;
	border-radius: 0.4rem;
	border: 1px solid ${colors.GREY.E2};
	background-color: ${colors.GREY.F8};
	overflow: hidden;

	.result-image {
		border-radius: 0;
	}

	svg {
		width: 1.8rem;
		height: 1.8rem;
	}

	${({ $showStackedCards }) =>
		$showStackedCards &&
		`
		position: relative;

		.result-image {
			position: relative;
			z-index: 1;
			border: 1px solid ${colors.WHITE};
			box-shadow: 0px -1px 2px rgba(0, 0, 0, 0.08),
				0px 4px 8px rgba(0, 0, 0, 0.12);
		}
	`}
`;

const StackedCardContainer = styled.div`
	position: absolute;
	margin-left: -0.5rem;
	margin-top: -0.7rem;

	svg {
		width: 5.2rem;
		height: 5.2rem;
	}
`;

const FallbackIcons = {
	city: <LocationSvg />,
	collections: <CollectionsSvg />,
	product: <TicketSvg />,
	default: <LocationSvg />,
};

type SearchItemImageProps = {
	imageUrl: string;
	alt: string;
	searchType: 'city' | 'product' | 'collections';
};

const SearchItemImage = ({
	imageUrl,
	alt,
	searchType,
}: SearchItemImageProps) => {
	const [error, setError] = useState(false);
	const isFallback = imageUrl?.includes('/fallback/');
	const showStackedCards = searchType === SEARCH_ENTITY_TYPE.COLLECTION;

	const handleImageError = () => setError(true);

	if (
		imageUrl &&
		!error &&
		!isFallback &&
		searchType !== SEARCH_ENTITY_TYPE.CITY
	) {
		return (
			<MainContainer>
				<Conditional if={showStackedCards}>
					<StackedCardContainer>
						<StackedCardSvg />
					</StackedCardContainer>
				</Conditional>
				<IconContainer $showStackedCards={showStackedCards}>
					<Image
						className='result-image'
						src={imageUrl}
						width={42}
						height={42}
						alt={alt}
						onError={handleImageError}
						priority
					/>
				</IconContainer>
			</MainContainer>
		);
	}

	return (
		<IconContainer $isFallback={isFallback}>
			{FallbackIcons[searchType] || FallbackIcons['default']}
		</IconContainer>
	);
};

export default SearchItemImage;
