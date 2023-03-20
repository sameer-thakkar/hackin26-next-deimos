/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import ViewAllLink from 'Components/desktop/viewAllLink';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';
import Conditional from 'Components/common/conditional';

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import {
	getAllPlacesToVisitAsPath,
	getAllPlacesToVisitHref,
} from 'Utils/collectionsUtils';
import { getCollectionCardIdsByCityCode } from 'Utils/stateUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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

const TopAttractionSection = ({
	cityCode,
	cityName,
	lang,
	isGlobalHomePage,
	collectionIds,
	currentCollectionId,
	onScrollIntoView,
}) => {
	const updatedCollectionIds = collectionIds.filter(
		collectionId => collectionId !== currentCollectionId,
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

const mapStateToProps = (state, ownProps) => ({
	collectionIds: getCollectionCardIdsByCityCode(state, ownProps.cityCode),
});

TopAttractionSection.propTypes = {
	cityName: PropTypes.string,
	cityCode: PropTypes.string,
	lang: PropTypes.string,
	isGlobalHomePage: PropTypes.bool,
};

export default connect(mapStateToProps)(TopAttractionSection);
