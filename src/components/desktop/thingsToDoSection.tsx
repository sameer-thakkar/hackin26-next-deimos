/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HorizontalTabs from 'Components/desktop/horizontalTabs';

/* Constants */
import { strings } from 'Constants/strings';

/* Utils */
import { thingsToDoProps } from 'Utils/collectionsUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const ThingsToDoSectionWrapper = styled.div`
	max-width: 120em;
	min-width: 100em;
	margin: 7.2rem auto 0 auto;
	display: flex;
	flex-direction: column;
	width: 100%;
	.horizontalTabSection {
		margin-top: 3.2em;
	}
	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

interface TEntityTypes {
	isCategory: boolean;
	id?: number;
	categoryId?: number;
}

export interface TThingsToDoSectionProps {
	cityDisplayName: string;
	categoryId: Number;
	categoriesAndSubCategoriesInfo: Array<TEntityTypes>;
}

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
		<ThingsToDoSectionWrapper>
			<FeedSectionHeader
				title={strings.THINGS_TO_DO.CITY}
				headingType={'h2'}
				newDesignSystem
			/>
			<HorizontalTabs
				className={'horizontalTabSection'}
				categories={entitiesInfo}
			/>
		</ThingsToDoSectionWrapper>
	);
};

export default connect(thingsToDoProps)(ThingsToDoSection);
