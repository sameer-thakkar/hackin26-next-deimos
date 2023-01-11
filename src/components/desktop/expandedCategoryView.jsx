/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';

/* Components/Containers */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import ViewAllLink from 'Components/desktop/viewAllLink';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { getCityIdByCityCode } from 'Utils/stateUtils';
import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';

const ExpandedCategoryViewElements = ({
	lang,
	cityDisplayName,
	section,
	onScrollIntoView,
}) => {
	const { title, urlSlugs, tourGroups } = section;
	const productIds = tourGroups.map(({ id }) => id);
	if (!section || productIds.length === 0) {
		return null;
	}
	const categoryUrlAsPath = getCategoryUrlAsPath({
		urlSlugs,
		lang,
	});
	const constructorId = `${SECTION_CONSTRUCTOR_PREFIX}_${title.replace(
		/ /g,
		'_',
	)}`;
	return (
		<div className='expanded-sub-category' id={constructorId}>
			<FeedSectionHeader
				title={`${title} ${
					cityDisplayName ? `${strings.IN} ${cityDisplayName}` : ''
				}`}
				onScrollIntoView={onScrollIntoView}
			>
				<Conditional if={productIds.length > 4}>
					<ViewAllLink to={categoryUrlAsPath} />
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
		cityCode,
	} = ownProps;
	const cityId = getCityIdByCityCode(state, cityCode);
	return {
		lang,
		cityId,
	};
};

const ExpandedCategoryView = connect(mapStateToProps)(
	ExpandedCategoryViewElements,
);

export default ExpandedCategoryView;
