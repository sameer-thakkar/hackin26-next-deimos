/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';

/* Components/Containers */
import Heading from 'Components/common/heading';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Utilities */
import {
	getCategoryInfo,
	getCategoryProductMap,
	getCityIdByCityCode,
} from 'Utils/stateUtils';

/* Constants */
import { strings } from 'Constants/strings';
import {
	getCategoryUrlAsPath,
	getCategoryUrlHref,
} from 'Utils/collectionsUtils';

const ExpandedCategoryViewElements = props => {
	const {
		categoryProductMap,
		lang,
		categoryInfo,
		className,
		gridClassName,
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
		<div className={className || 'expanded-category'}>
			<Heading className='feed-elements-heading'>
				<h2 className={'heading-text'}>{`${displayName} ${
					cityDisplayName ? `${strings.IN} ${cityDisplayName}` : ''
				}`}</h2>
			</Heading>
			<ProductCardGrid
				productIds={productIds.slice(0 ,12)}
				showCityName={false}
				showMoreText={<LSpan>{strings.CMN_SEE_ALL}</LSpan>}
				showMoreLink={categoryUrlAsPath}
				showMoreLinkHref={categoryUrlHref}
				className={gridClassName}
				horizontal={true}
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
