/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';

/* Components/Containers */
import Heading from 'Components/common/heading';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Utilities */
import { getCityIdByCityCode } from 'Utils/stateUtils';
import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

const ExpandedCategoryViewElements = ({
	lang,
	className,
	gridClassName,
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
		<div className={className || 'expanded-category'} id={constructorId}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<Heading className='feed-elements-heading core-section-header-container'>
					<h2 className={'heading-text'}>{`${title} ${
						cityDisplayName
							? `${strings.IN} ${cityDisplayName}`
							: ''
					}`}</h2>
				</Heading>
			</TrackScrollIntoView>
			<RevampedProductCardGrid
				productIds={productIds.slice(0, 12)}
				showCityName={false}
				showMoreText={<LSpan>{strings.CMN_SEE_ALL}</LSpan>}
				showMoreLink={categoryUrlAsPath}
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
