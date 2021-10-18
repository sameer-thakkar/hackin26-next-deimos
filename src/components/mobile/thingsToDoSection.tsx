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

interface Props {
	cityDisplayName: string;
	categoriesAndSubCategoriesInfo: Array<string>;
}

const ThingsToDoSection = (props: Props) => {
	const { cityDisplayName, categoriesAndSubCategoriesInfo } = props;
	return (
		<ThingsToDoSectionWrapper className='things-to-do-section'>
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
				isMobile
			/>
		</ThingsToDoSectionWrapper>
	);
};

export default connect(thingsToDoProps)(ThingsToDoSection);
