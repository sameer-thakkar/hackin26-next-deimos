import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

/* Components, Assets */
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronRightCitiesPage } from 'Assets/svg/feedPage';

import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import PlatformUtils from 'Utils/platformUtils';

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

		img {
			width: calc(100vw - 4.8rem) !important;
		}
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

const CollectionHeader = styled.h3`
	display: flex;
	align-items: center;
	margin-bottom: 0.8rem;

	&.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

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

	@media (max-width: 768px) {
		&.collection-name {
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
	const router = useRouter();
	const isDesktop = PlatformUtils.isDesktop();
	const { cardImageUrl, heroImageUrl, displayName, urlSlugs } =
		collectionInfo;
	const collectionUrlHref = getCollectionUrlAsPath({
		urlSlugs,
		lang,
	});
	const imageUrl = isDesktop ? cardImageUrl : heroImageUrl || cardImageUrl;

	const handleClick = (e: any) => {
		e.preventDefault();
		e.stopPropagation();
		router.push(collectionUrlHref);
	};

	return (
		<StyledCard onClick={handleClick}>
			<ImageContainer>
				<Image
					src={imageUrl}
					width={isDesktop ? 180 : 343}
					height={isDesktop ? 240 : 218}
					alt={displayName}
				/>
			</ImageContainer>
			<CollectionDetails>
				<Link href={collectionUrlHref}>
					<a>
						<CollectionHeader
							onClick={handleClick}
							className='collection-name'
						>
							<LSpan className='collection-index'>{index}</LSpan>
							{collectionInfo.heading}
						</CollectionHeader>
					</a>
				</Link>
				<LSpan className='collection-subtext'>
					{collectionInfo.subtext}
				</LSpan>
				<CollectionsLink>
					<LSpan>{strings.SEE_TICKETS}</LSpan>
					<ChevronRightCitiesPage />
				</CollectionsLink>
			</CollectionDetails>
		</StyledCard>
	);
};

export default MustDoThingsCollectionCard;
