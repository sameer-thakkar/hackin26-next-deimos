import { connect } from 'react-redux';
import Link from 'next/link';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import MustDoThingsCollectionCard from 'Components/common/mustDoThingsCollectionCard';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import VerticalCollectionCards from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards';

import { ChevronRight } from 'Assets/svg/feedPage';

import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';

import { TOFU_VERTICAL_COLLECTION_LAYOUT_CITIES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { CE_SUBTEXTS } from '../itinerariesBlogSection/constants';
import MobileCarousel from '../mobileCarousel';
import { FeedSectionHeader } from '../topAttractionSection';

import { topAttrCarouselContainerStyles } from './styles';
import type { TProps } from './types';

const TopAttractionSectionV2 = ({
	onScrollIntoView,
	lang,
	cityCode,
	collectionsArray,
}: TProps) => {
	const uppercasedCityCode = cityCode?.toUpperCase();
	const isVerticalCollectionsLayout =
		TOFU_VERTICAL_COLLECTION_LAYOUT_CITIES.includes(uppercasedCityCode);
	const sectionHeading = strings.TOP_10_TRENDING_THINGS_TO_DO;

	const filteredCollections = collectionsArray
		?.filter((collection: any) => !!collection?.subtext)
		?.slice(0, 10)
		.map(collection => ({
			...collection,
			subtext:
				CE_SUBTEXTS[uppercasedCityCode]?.[collection.id]?.subtexts[
					lang
				] || collection.subtext,
		}));
	const styles = topAttrCarouselContainerStyles();
	const allPlacesToVisitURL = getAllPlacesToVisitURL({
		lang,
		cityCode,
	});

	return (
		<div className={styles.container}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<FeedSectionHeader className='core-section-header-container'>
					<LH2 className={'heading-text'}>{sectionHeading}</LH2>
					<Conditional if={!isVerticalCollectionsLayout}>
						<Link
							href={getAllPlacesToVisitURL({
								lang,
								cityCode,
							})}
							passHref
							className='view-all-link'
							rel='noopener noreferrer'
						>
							<div className='view-all-link-container'>
								<LSpan className='view-all-link-text'>
									{strings.CMN_SEE_ALL}
								</LSpan>
								<ChevronRight />
							</div>
						</Link>
					</Conditional>
				</FeedSectionHeader>
			</TrackScrollIntoView>
			<RenderOneOf
				positionalConditions={[
					isVerticalCollectionsLayout,
					!isVerticalCollectionsLayout,
				]}
			>
				<VerticalCollectionCards
					filteredCollections={filteredCollections}
					cityCode={cityCode}
					lang={lang}
					allPlacesToVisitURL={allPlacesToVisitURL}
				/>
				<MobileCarousel>
					{filteredCollections?.map(
						(collection: any, index: number) => (
							<div
								key={collection.id}
								className={styles.cardContainer}
							>
								<MustDoThingsCollectionCard
									key={collection.id}
									index={index}
									lang={lang}
									collectionInfo={collection}
									parentIdentifier={createSanitisedIdentifer(
										sectionHeading,
									)}
									variant='top-attraction'
								/>
							</div>
						),
					)}
				</MobileCarousel>
			</RenderOneOf>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { cityCode } = ownProps;
	const collectionIds = getCollectionCardIdsByCityCode(state, cityCode);
	const collectionsArray = collectionIds.map((collectionId: any) =>
		getCollectionCardById(state, collectionId),
	);
	return {
		collectionsArray,
	};
};

export default connect(mapStateToProps)(TopAttractionSectionV2);
