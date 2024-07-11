import React from 'react';
import { connect } from 'react-redux';

import Heading from 'Components/common/heading';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';

import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getCityIdByCityCode } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ExpandedCategoryViewElements = ({
	lang,
	className,
	gridClassName,
	section,
	onScrollIntoView,
	sectionIndex,
}: any) => {
	const { title, urlSlugs, tourGroups, heading } = section;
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
	const sectionDataPayload =
		sectionIndex !== undefined
			? {
					[ANALYTICS_PROPERTIES.CITY_CATEGORY_RANK]: sectionIndex,
			  }
			: {};

	return (
		<div className={className || 'expanded-category'} id={constructorId}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<Heading className='feed-elements-heading core-section-header-container'>
					<h2 css={{ minHeight: '1rem' }} className={'heading-text'}>
						{heading}
					</h2>
				</Heading>
			</TrackScrollIntoView>
			<RevampedProductCardGrid
				productIds={productIds.slice(0, 12)}
				showCityName={false}
				// @ts-expect-error TS(2769): No overload matches this call.
				showMoreText={<LSpan>{strings.CMN_SEE_ALL}</LSpan>}
				showMoreLink={categoryUrlAsPath}
				className={gridClassName}
				horizontal={true}
				parentIdentifier={createSanitisedIdentifer(heading)}
				sectionDataPayload={sectionDataPayload}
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
