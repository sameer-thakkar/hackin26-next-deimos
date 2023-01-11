/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HorizontalTabs from 'Components/common/horizontalTabs';
import Accordion from 'Components/common/slices/accordion';

/* Utils */
import { thingsToDoProps } from 'Utils/collectionsUtils';
import PlatformUtils from 'Utils/platformUtils';

/* Constants */
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { TrackScrollIntoView } from './trackInViewWrapper';

/* Styled Components */
export const ThingsToDoSectionWrapper = styled.div<{
	$isOnExperiencePage?: boolean;
	ref?: React.MutableRefObject<any>;
}>`
	max-width: 120rem;
	min-width: 100rem;
	margin: 7.2rem auto 0 auto;
	display: flex;
	flex-direction: column;
	width: 100%;

	.horizontalTabSection {
		margin-top: 3.2em;
	}

	.feed-section-header-title {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	@media (max-width: 768px) {
		max-width: unset;
		min-width: unset;
		width: calc(100% - 4.8rem);
		margin: 4.8rem 2.4rem;

		.horizontalTabSection {
			margin-top: 2.4em;
		}

		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		${({ $isOnExperiencePage }) =>
			$isOnExperiencePage &&
			`
			margin: 4.8rem 0;
			width: 100%;
		
			.core-section-header {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			}
		`}

		details {
			border-top: none;
			border-bottom: 1px solid ${colors.GREY_DS.G6};
			padding-bottom: 2.4rem;

			summary {
				padding-top: 0;
			}

			&[open] {
				.heading {
					margin-bottom: 1.6rem;
				}

				.horizontalTabSection {
					margin-top: 0.8rem;
				}
			}
		}
	}
`;

interface TEntityTypes {
	id?: number;
	isCategory: boolean;
	categoryId?: number;
}

export interface TThingsToDoSectionProps {
	cityDisplayName: string;
	categoryId: Number;
	categoriesAndSubCategoriesInfo: Array<TEntityTypes>;
	isGlobalHomePage?: boolean;
	isOnExperiencePage?: boolean;
	onScrollIntoView: () => void;
}

const ThingsToDoSection = ({
	categoriesAndSubCategoriesInfo,
	categoryId,
	isGlobalHomePage = false,
	isOnExperiencePage = false,
	onScrollIntoView,
}: TThingsToDoSectionProps) => {
	const isMobile = !PlatformUtils.isDesktop();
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
		<ThingsToDoSectionWrapper $isOnExperiencePage={isOnExperiencePage}>
			{isMobile && isGlobalHomePage ? (
				<TrackScrollIntoView callback={onScrollIntoView}>
					<Accordion
						heading={strings.THINGS_TO_DO.CITY}
						content={
							<HorizontalTabs
								className={'horizontalTabSection'}
								categories={entitiesInfo}
							/>
						}
					/>
				</TrackScrollIntoView>
			) : (
				<>
					<FeedSectionHeader
						title={strings.THINGS_TO_DO.CITY}
						headingType={'h2'}
						newDesignSystem
						onScrollIntoView={onScrollIntoView}
					/>
					<HorizontalTabs
						className={'horizontalTabSection'}
						categories={entitiesInfo}
					/>
				</>
			)}
		</ThingsToDoSectionWrapper>
	);
};

export default connect(thingsToDoProps)(ThingsToDoSection);
