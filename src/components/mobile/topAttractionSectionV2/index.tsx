import { connect } from 'react-redux';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import VerticalCollectionCards from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards';

import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { CE_SUBTEXTS } from '../itinerariesBlogSection/constants';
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
		<div
			data-qa-marker='qaid-top-attraction-section-v2'
			className={styles.container}
		>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<FeedSectionHeader className='core-section-header-container'>
					<LH2 className={'heading-text'}>{sectionHeading}</LH2>
				</FeedSectionHeader>
			</TrackScrollIntoView>
			<VerticalCollectionCards
				filteredCollections={filteredCollections}
				cityCode={cityCode}
				lang={lang}
				allPlacesToVisitURL={allPlacesToVisitURL}
			/>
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
