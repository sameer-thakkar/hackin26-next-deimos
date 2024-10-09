import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

/* Components, Assets */
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronRightCitiesPage } from 'Assets/svg/feedPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledCard = styled.div`
	display: flex;
	cursor: pointer;

	@media (max-width: 768px) {
		flex-direction: column;
	}
`;

const ImageContainer = styled.div`
	width: 11.25rem;
	max-height: 15rem;
	flex-shrink: 0;

	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 0.25rem;
	}

	@media (max-width: 768px) {
		width: 100%;
		overflow: hidden;
		border-radius: 0.25rem;

		img {
			width: 100%;
			min-width: 100%;
		}
	}
`;

const CollectionDetails = styled.div`
	margin-left: 1.5rem;

	.collection-subtext {
		display: -webkit-box;
		-webkit-line-clamp: 5;
		-webkit-box-orient: vertical;
		overflow: hidden;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	@media (max-width: 768px) {
		margin: 1rem 0 0;

		.collection-subtext {
			-webkit-line-clamp: 3;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}

	a {
		display: inline-block;
	}
`;

const CollectionHeader = styled.h3`
	display: flex;
	align-items: center;
	margin-bottom: 0.5rem;

	&.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.collection-index {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		margin-right: 0.5rem;
		display: flex;
		justify-content: center;
		flex-shrink: 0;
		background: ${colors.GREY_DS.G2};
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	}

	@media (max-width: 768px) {
		&.collection-name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		}
	}
`;

const CollectionsLink = styled.span`
	cursor: pointer;
	margin-top: 1rem;
	display: flex;
	align-items: center;
	color: ${colors.CANDY_PINK};

	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
	svg {
		width: 0.75rem;
		height: 0.75rem;
		margin-left: 0.25rem;
	}

	&:hover {
		span {
			text-decoration: underline;
		}
	}
`;

const MustDoThingsCollectionCard = ({
	collectionInfo,
	index,
	lang,
	parentIdentifier,
	sectionDataPayload = {},
}: {
	collectionInfo: any;
	index: number;
	lang: string;
	parentIdentifier?: string;
	sectionDataPayload?: Record<string, any>;
}) => {
	const cardRef = useRef<HTMLDivElement | null>(null);
	const router = useRouter();
	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: 1,
		},
	});
	const isDesktop = PlatformUtils.isDesktop();
	const {
		cardImageUrl,
		heroImageUrl,
		displayName,
		subtext,
		urlSlugs,
		id,
		cityCode,
		name,
	} = collectionInfo;
	const collectionUrlHref = getCollectionUrlAsPath({
		urlSlugs,
		lang,
	});
	const imageUrl = isDesktop ? cardImageUrl : heroImageUrl || cardImageUrl;

	useEffect(() => {
		if (isOnScreen) {
			trackCollectionCardViewed();
		}
	}, [isOnScreen]);

	const handleClick = (e: any) => {
		e.preventDefault();
		e.stopPropagation();
		trackCollectionCardClicked();
		router.push(collectionUrlHref);
	};

	const trackCollectionCardClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'SEO Card',
			...(index !== undefined && {
				[ANALYTICS_PROPERTIES.RANKING]: index,
			}),
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			...sectionDataPayload,
		});
	};

	const trackCollectionCardViewed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'SEO Card',
			...(index !== undefined
				? {
						[ANALYTICS_PROPERTIES.RANKING]: index,
				  }
				: {}),
			...(parentIdentifier
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								parentIdentifier,
							),
				  }
				: {}),
			...sectionDataPayload,
		});
	};

	return (
		<StyledCard onClick={handleClick} ref={cardRef}>
			<ImageContainer>
				<Image
					src={imageUrl}
					width={isDesktop ? 180 : 343}
					height={isDesktop ? 240 : 218}
					alt={displayName}
				/>
			</ImageContainer>
			<CollectionDetails>
				<Link href={collectionUrlHref} aria-label={displayName}>
					<CollectionHeader
						onClick={handleClick}
						className='collection-name'
					>
						<LSpan className='collection-index'>{index}</LSpan>
						{displayName}
					</CollectionHeader>
				</Link>
				<LSpan className='collection-subtext'>{subtext}</LSpan>
				<CollectionsLink>
					<LSpan>{strings.SEE_TICKETS}</LSpan>
					<ChevronRightCitiesPage
						strokeColor={colors.CANDY_PINK}
						height={12}
						width={12}
					/>
				</CollectionsLink>
			</CollectionDetails>
		</StyledCard>
	);
};

export default MustDoThingsCollectionCard;
