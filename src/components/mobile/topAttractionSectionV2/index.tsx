import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import MustDoThingsCollectionCard from 'Components/common/mustDoThingsCollectionCard';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { ChevronRight } from 'Assets/svg/productCard';

import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';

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
	const sectionHeading = strings.TOP_10_TRENDING_THINGS_TO_DO;
	const filteredCollections = collectionsArray
		?.filter((collection: any) => !!collection.subtext)
		?.slice(0, 10)
		.map(collection => ({
			...collection,
			subtext:
				CE_SUBTEXTS[cityCode?.toUpperCase()]?.[collection.id]
					?.subtext || collection.subtext,
		}));
	const styles = topAttrCarouselContainerStyles();
	return (
		<div className={styles.container}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<FeedSectionHeader className='core-section-header-container'>
					<LH2 className={'heading-text'}>{sectionHeading}</LH2>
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
				</FeedSectionHeader>
			</TrackScrollIntoView>
			<MobileCarousel>
				{filteredCollections?.map((collection: any, index: number) => (
					<div key={collection.id} className={styles.cardContainer}>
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
				))}
			</MobileCarousel>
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
