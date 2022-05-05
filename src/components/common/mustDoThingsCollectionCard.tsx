import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utils */
import { getCollectionUrlHref } from 'Utils/collectionsUtils';
import PlatformUtils from 'Utils/platformUtils';

/* Components, Assets */
import LazyImage from 'Components/common/lazyImage';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ChevronRightCitiesPage } from 'Assets/svg/feedPage';

/* Constants */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

const StyledCard = styled.div`
	display: flex;
	cursor: pointer;

	@media (max-width: 768px) {
		flex-direction: column;
	}
`;

const ImageContainer = styled.div`
	width: 18rem;
	height: 24rem;
	flex-shrink: 0;

	img {
		width: 100%;
		height: 100%;
		border-radius: 0.4rem;
		object-fit: contain;
	}

	@media (max-width: 768px) {
		width: 100%;
		height: auto;
	}
`;

const CollectionDetails = styled.div`
	margin-left: 2.4rem;

	.collection-subtext {
		display: -webkit-box;
		-webkit-line-clamp: 5;
		-webkit-box-orient: vertical;
		overflow: hidden;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	@media (max-width: 768px) {
		margin: 1.6rem 0 0;

		.collection-subtext {
			-webkit-line-clamp: 3;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}
`;

const CollectionHeader = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 0.8rem;

	.collection-index {
		width: 2.4rem;
		height: 2.4rem;
		border-radius: 50%;
		margin-right: 0.8rem;
		display: flex;
		justify-content: center;
		background: ${colors.GREY_DS.G2};
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	}

	h1 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	@media (max-width: 768px) {
		h1 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		}
	}
`;

const CollectionsLink = styled.span`
	cursor: pointer;
	margin-top: 1.6rem;
	display: flex;
	align-items: center;
	color: ${colors.LINK_BLUE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}

	svg {
		width: 1.6rem;
		height: 1.6rem;
		margin-left: 0.8rem;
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
}: {
	collectionInfo: any;
	index: number;
	lang: string;
}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const { id, cardImageUrl, heroImageUrl, displayName } = collectionInfo;
	const collectionUrlHref = getCollectionUrlHref({
		id,
		lang,
	});
	const imageUrl = isDesktop ? cardImageUrl : heroImageUrl || cardImageUrl;

	return (
		<Link href={collectionUrlHref}>
			<StyledCard>
				<ImageContainer>
					<LazyImage
						url={imageUrl}
						width={isDesktop ? 180 : 343}
						height={isDesktop ? 240 : 218}
						alt={displayName}
					/>
				</ImageContainer>
				<CollectionDetails>
					<CollectionHeader>
						<LSpan className='collection-index'>{index}</LSpan>
						<h1>{collectionInfo.heading}</h1>
					</CollectionHeader>
					<LSpan className='collection-subtext'>
						{collectionInfo.subtext}
					</LSpan>
					<CollectionsLink>
						<LSpan>{strings.SEE_TICKETS}</LSpan>
						<ChevronRightCitiesPage />
					</CollectionsLink>
				</CollectionDetails>
			</StyledCard>
		</Link>
	);
};

export default MustDoThingsCollectionCard;
