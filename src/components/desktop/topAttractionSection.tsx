
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';
import ViewAllLink from 'Components/desktop/viewAllLink';

import {
	getAllPlacesToVisitAsPath,
	getAllPlacesToVisitHref,
} from 'Utils/collectionsUtils';
import { getCollectionCardIdsByCityCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const TopAttractionSectionWrapper = styled.div`
	margin-top: 6rem;
	width: 100%;
	background: ${colors.GREY['F8']};

	.view-all-link-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
	}
`;

const SectionContainer = styled.div`
	max-width: 120em;
	min-width: 100em;
	margin: 0 auto;
	padding: 6.4rem 0 3.2rem;
	display: flex;
	flex-direction: column;
	width: 100%;

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

type TopAttractionSectionProps = {
	cityName?: string;
	cityCode?: string;
	lang?: string;
	isGlobalHomePage?: boolean;
	collectionIds?: any;
	currentCollectionId?: any;
	onScrollIntoView?: any;
};

const TopAttractionSection = ({
	cityCode,
	cityName,
	lang,
	isGlobalHomePage,
	collectionIds,
	currentCollectionId,
	onScrollIntoView,
}: TopAttractionSectionProps) => {
	const updatedCollectionIds = collectionIds.filter(
		(collectionId: any) => collectionId !== currentCollectionId,
	);
	return (
		<Conditional if={updatedCollectionIds.length > 0}>
			<TopAttractionSectionWrapper>
				<SectionContainer>
					<FeedSectionHeader
						title={
							isGlobalHomePage
								? strings.TOP_ATTRACTION.GLOBAL
								: strings.formatString(
										strings.TOP_ATTRACTION.CITY,
										cityName,
								  )
						}
						onScrollIntoView={onScrollIntoView}
						headingType={'h2'}
						newDesignSystem
					>
						<Conditional
							if={!isGlobalHomePage && collectionIds.length > 6}
						>
							<ViewAllLink
								href={getAllPlacesToVisitHref({ lang })}
								to={getAllPlacesToVisitAsPath({
									lang,
									cityCode,
								})}
								text={strings.CMN_SEE_ALL}
							/>
						</Conditional>
					</FeedSectionHeader>
					<TopAttractionCarousel
						lang={lang}
						cityCode={cityCode}
						currentCollectionId={currentCollectionId}
						showAllCards={isGlobalHomePage}
					/>
				</SectionContainer>
			</TopAttractionSectionWrapper>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	collectionIds: getCollectionCardIdsByCityCode(state, ownProps.cityCode),
});

export default connect(mapStateToProps)(TopAttractionSection);
