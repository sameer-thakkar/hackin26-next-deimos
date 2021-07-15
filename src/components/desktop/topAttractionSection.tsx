/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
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
	getAllAttractionsAsPath,
	getAllAttractionsHref,
} from 'Utils/collectionsUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const TopAttractionSectionWrapper = styled.div`
	margin-top: 9.6em;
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
	padding: 6.4em 0;
	display: flex;
	flex-direction: column;
	width: 100%;
	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 0.8em;
`;

const TopAttractionSection = ({
	cityCode,
	cityName,
	lang,
	isGlobalHomePage,
}) => {
	return (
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
					headingType={'h2'}
					newDesignSystem
				>
					<Conditional if={!isGlobalHomePage}>
						<ViewAllLink
							href={getAllAttractionsHref({ lang })}
							to={getAllAttractionsAsPath({ lang, cityCode })}
							text={strings.CMN_SEE_ALL}
						/>
					</Conditional>
				</FeedSectionHeader>
				<SpaceBlock />
				<TopAttractionCarousel lang={lang} cityCode={cityCode} />
			</SectionContainer>
		</TopAttractionSectionWrapper>
	);
};

TopAttractionSection.propTypes = {
	cityName: PropTypes.string,
	cityCode: PropTypes.string,
	lang: PropTypes.string,
	isGlobalHomePage: PropTypes.bool,
};

export default TopAttractionSection;
