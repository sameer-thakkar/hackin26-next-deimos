import React from 'react';
import { connect } from 'react-redux';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';
import { getCityIdByCityCode } from 'Utils/stateUtils';

import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ExpandedCategoryViewElements = ({
	lang,
	cityDisplayName,
	section,
	onScrollIntoView,
}: any) => {
	const { title, urlSlugs, tourGroups } = section;
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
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
	const feedSectionHeader = title
		? `${title} ${
				cityDisplayName ? `${strings.IN} ${cityDisplayName}` : ''
		  }`
		: '';
	return (
		<div className='expanded-sub-category' id={constructorId}>
			<FeedSectionHeader
				title={feedSectionHeader}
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

const mapStateToProps = (state: any, ownProps: any) => {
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
