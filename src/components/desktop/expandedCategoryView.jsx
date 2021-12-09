/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';

/* Components/Containers */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import ViewAllLink from 'Components/desktop/viewAllLink';
import Conditional from 'Components/common/conditional';

/* Utilities */
import {
	getCategoryInfo,
	getCategoryProductMap,
	getCityIdByCityCode,
} from 'Utils/stateUtils';
import {
	getCategoryUrlAsPath,
	getCategoryUrlHref,
} from 'Utils/collectionsUtils';

/* Constants */
import { strings } from 'Constants/strings';

const ExpandedCategoryViewElements = props => {
	const {
		categoryProductMap,
		lang,
		categoryInfo,
		cityId,
		cityDisplayName,
	} = props;
	if (!categoryInfo && !categoryProductMap) return null;
	const { productIds } = categoryProductMap;
	const { displayName, id, urlSlugs } = categoryInfo;
	if (productIds === null || productIds.length === 0) {
		return null;
	}
	const categoryUrlAsPath = getCategoryUrlAsPath({
		urlSlugs,
		lang,
		isAmp: false,
	});
	const categoryUrlHref = getCategoryUrlHref({
		id,
		lang,
		cityId,
	});
	return (
		<div className='expanded-sub-category'>
			<FeedSectionHeader
				title={`${displayName} ${
					cityDisplayName ? `${strings.IN} ${cityDisplayName}` : ''
				}`}
			>
				<Conditional if={productIds.length > 4}>
					<ViewAllLink
						to={categoryUrlAsPath}
						href={categoryUrlHref}
					/>
				</Conditional>
			</FeedSectionHeader>
			<ProductCardList
				productIds={productIds}
				showCityName={false}
				renderImagesInServer={true}
			/>
		</div>
	);
};

const mapStateToProps = (state, ownProps) => {
	const {
		location: {
			query: { lang },
		},
		categoryId,
		cityCode,
	} = ownProps;
	const categoryInfo = getCategoryInfo(state, categoryId);
	const categoryProductMap = getCategoryProductMap(state, categoryId);
	const cityId = getCityIdByCityCode(state, cityCode);
	return {
		categoryInfo,
		lang,
		categoryProductMap,
		cityId,
	};
};

const ExpandedCategoryView = connect(mapStateToProps)(
	ExpandedCategoryViewElements,
);

export default ExpandedCategoryView;
