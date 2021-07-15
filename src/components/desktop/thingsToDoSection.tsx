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
	margin: 9.6em auto 0 auto;
	display: flex;
	flex-direction: column;
	width: 100%;
	font-size: 10px;
	.horizontalTabSection {
		margin-top: 3.2em;
	}
	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

interface Props {
	cityDisplayName: string;
	categoriesAndSubCategoriesInfo: Array<string>;
}

const ThingsToDoSection = (props: Props) => {
	const { cityDisplayName, categoriesAndSubCategoriesInfo } = props;
	return (
		<ThingsToDoSectionWrapper>
			<FeedSectionHeader
				title={
					cityDisplayName
						? strings.formatString(
								strings.THINGS_TO_DO.CITY,
								cityDisplayName,
						  )
						: strings.THINGS_TO_DO.GLOBAL
				}
				headingType={'h2'}
				newDesignSystem
			/>
			<HorizontalTabs
				className={'horizontalTabSection'}
				categories={categoriesAndSubCategoriesInfo}
			/>
		</ThingsToDoSectionWrapper>
	);
};

export default connect(thingsToDoProps)(ThingsToDoSection);
