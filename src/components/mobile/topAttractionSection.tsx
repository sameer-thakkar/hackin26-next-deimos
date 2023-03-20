// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import TopAttractionCarousel from 'Components/mobile/topAttractionCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';

/* Constants */
import { strings } from 'Constants/strings';
import { GLOBAL_CITY_CODE } from 'Constants/constants';

/* Assets */
import { ChevronRight } from 'Assets/svg/productCard';

/* Utilities */
import {
	getAllPlacesToVisitAsPath,
	getAllPlacesToVisitHref,
} from 'Utils/collectionsUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';
import { connect } from 'react-redux';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

/* Styled Components */
const TopAttractionSectionWrapper = styled.div`
	margin-top: 2.4em;
	width: 100%;
	${({ isCategoriesPage }) =>
		!isCategoriesPage && `background: ${colors.GREY['F8']}`};

	.view-all-link-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const FeedSectionHeader = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 2.4em 1.2em 2.4em;

	h2.heading-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.view-all-link-container {
		display: flex;
		font-size: 10px;
		justify-content: center;
		align-items: center;
		.view-all-link-text {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		}
		svg {
			margin-left: 0.4em;
			width: 1.2em;
			height: 1.2em;
		}
	}
`;

const SectionContainer = styled.div`
	${({ isCategoriesPage }) =>
		!isCategoriesPage && `padding-top: 3.2em; padding-bottom: 1.2em`};
	display: flex;
	flex-direction: column;
`;

const TopAttractionSection = ({
	cityCode,
	cityName,
	lang,
	isGlobalHomePage,
	isCategoriesPage,
	currentCollectionId,
	collectionIds,
	onScrollIntoView,
}) => {
	const isCityBasedEntity = !(
		isGlobalHomePage ||
		!cityCode ||
		(cityCode && cityCode === GLOBAL_CITY_CODE)
	);
	const updatedCollectionIds = collectionIds?.length
		? collectionIds?.filter(
				collectionId => collectionId !== currentCollectionId,
		  )
		: [];
	return (
		<Conditional if={!collectionIds || updatedCollectionIds?.length > 0}>
			<TopAttractionSectionWrapper isCategoriesPage={isCategoriesPage}>
				<SectionContainer isCategoriesPage={isCategoriesPage}>
					<TrackScrollIntoView callback={onScrollIntoView}>
						<FeedSectionHeader className='core-section-header-container'>
							<LH2 className={'heading-text'}>
								{!cityCode || isGlobalHomePage
									? strings.TOP_ATTRACTION.GLOBAL
									: strings.formatString(
											strings.TOP_ATTRACTION.CITY,
											cityName,
									  )}
							</LH2>
							<Conditional if={isCityBasedEntity}>
								<Link
									href={getAllPlacesToVisitHref({ lang })}
									as={getAllPlacesToVisitAsPath({
										lang,
										cityCode,
									})}
									passHref
								>
									<a
										className='view-all-link'
										rel='noopener noreferrer'
									>
										<div className='view-all-link-container'>
											<LSpan className='view-all-link-text'>
												{strings.CMN_SEE_ALL}
											</LSpan>
											<ChevronRight />
										</div>
									</a>
								</Link>
							</Conditional>
						</FeedSectionHeader>
					</TrackScrollIntoView>
					<TopAttractionCarousel
						lang={lang}
						cityCode={cityCode || GLOBAL_CITY_CODE}
						isCategoriesPage={isCategoriesPage}
						currentCollectionId={currentCollectionId}
						showAllCards={isGlobalHomePage}
					/>
				</SectionContainer>
			</TopAttractionSectionWrapper>
		</Conditional>
	);
};

TopAttractionSection.propTypes = {
	cityName: PropTypes.string,
	cityCode: PropTypes.string,
	lang: PropTypes.string,
	isGlobalHomePage: PropTypes.bool,
	isCategoriesPage: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const { categoryId, subCategoryId, cityCode } = ownProps;
	let collectionIds;

	if (subCategoryId)
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	else if (categoryId)
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
	else collectionIds = getCollectionCardIdsByCityCode(state, cityCode);

	return { collectionIds };
};

export default connect(mapStateToProps)(TopAttractionSection);
