/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HorizontalTabs from 'Components/desktop/horizontalTabs';

/* Types */
import { TThingsToDoSectionProps } from 'Components/desktop/thingsToDoSection';

/* Constants */
import { strings } from 'Constants/strings';

/* Utils */
import { thingsToDoProps } from 'Utils/collectionsUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const ThingsToDoSectionWrapper = styled.div`
	margin: 4.8em 2.4em;
	display: flex;
	flex-direction: column;

	.horizontalTabSection {
		margin-top: 2.4em;
	}

	.feed-section-header-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const ThingsToDoSection = ({
	categoriesAndSubCategoriesInfo,
	categoryId,
}: TThingsToDoSectionProps) => {
	let entitiesInfo = [...categoriesAndSubCategoriesInfo];
	// filter out the category and subcategories in case of ca/sc page
	if (categoryId) {
		entitiesInfo = entitiesInfo.filter(entity =>
			entity.isCategory
				? entity.id !== categoryId
				: entity.categoryId !== categoryId,
		);
	}

	return (
		<ThingsToDoSectionWrapper className='things-to-do-section'>
			<FeedSectionHeader
				title={strings.THINGS_TO_DO.CITY}
				headingType={'h2'}
				newDesignSystem
			/>
			<HorizontalTabs
				className={'horizontalTabSection'}
				categories={entitiesInfo}
				isMobile
			/>
		</ThingsToDoSectionWrapper>
	);
};

export default connect(thingsToDoProps)(ThingsToDoSection);
