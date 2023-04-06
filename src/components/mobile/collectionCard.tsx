
import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCityDisplayName } from 'Utils/cityUtils';
import {
	getCollectionUrlAsPath,
	getCollectionUrlHref,
} from 'Utils/collectionsUtils';
import { formatPrice } from 'Utils/gen';
import {
	getCitiesMap,
	getCollectionCardById,
	getCurrenciesMap,
	getCurrentCityCode,
} from 'Utils/stateUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CollectionContainerWrapper = styled.div`
	display: flex;
	margin: 1.2em 0.8em;
	position: relative;

	&.collection-card {
		font-size: 10px;
		line-height: 1em;
	}
`;
const CollectionCardContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const ImageContainer = styled.div`
	width: 15.6em;
	height: 20.8em;
	border-radius: 0.4em;

	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 0.4em;
	}
`;

const CollectionIndex = styled.div`
	position: absolute;
	top: 0.8rem;
	left: 0.8rem;
	width: 2.4rem;
	height: 2.4rem;
	color: ${colors.GREY_DS.G2};
	background: ${colors.GREY_DS.G8};
	border: 1px solid ${colors.GREY_DS.G5};
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
`;

const CollectionName = styled.div`
	margin-top: 0.8em;
	width: 15.6em;

	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
`;

const CollectionPrice = styled.div`
	margin-top: 0.4em;

	.collection-price {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const CollectionCard = ({
	collectionCardInfo,
	lang,
	id,
	citiesMap,
	currentCityCode,
	currenciesMap,
	collectionNamePrefix,
	showPrice = true,
}: any) => {
	const { displayName, heroImageUrl, startingPrice, urlSlugs, cityCode } =
		collectionCardInfo;
	const collectionUrlAsPath = getCollectionUrlAsPath({
		urlSlugs,
		lang,
	});
	const collectionUrlHref = getCollectionUrlHref({
		id,
		lang,
	});
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	let collectionStartingPrice;
	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap?.[currency];
		collectionStartingPrice = formatPrice(listingPrice, currencyObj);
	}
	const subHeading =
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice
			? `${strings.FROM} ${collectionStartingPrice}`
			: cityDisplayName;
	return (
		<Link
			as={collectionUrlAsPath}
			href={collectionUrlHref}
			key={id}
			passHref
		>
			<CollectionContainerWrapper className={'collection-card'} as={'a'}>
				<CollectionCardContainer>
					<ImageContainer className={'image-container'}>
						<Image
							src={heroImageUrl}
							width={150}
							height={200}
							alt={displayName}
							layout={'responsive'}
						/>
					</ImageContainer>

					<Conditional if={collectionNamePrefix}>
						<CollectionIndex>
							<span>{collectionNamePrefix}</span>
						</CollectionIndex>
					</Conditional>
					<CollectionName>
						<LSpan className='collection-name'>{displayName}</LSpan>
					</CollectionName>

					<Conditional if={showPrice}>
						<CollectionPrice>
							<LSpan className='collection-price'>
								{subHeading}
							</LSpan>
						</CollectionPrice>
					</Conditional>
				</CollectionCardContainer>
			</CollectionContainerWrapper>
		</Link>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		id,
		router: {
			query: { lang = 'en' },
		},
	} = ownProps;
	return {
		collectionCardInfo: getCollectionCardById(state, id),
		citiesMap: getCitiesMap(state),
		currentCityCode: getCurrentCityCode(state),
		currenciesMap: getCurrenciesMap(state),
		lang,
	};
};

export default withRouter(connect(mapStateToProps)(CollectionCard));
