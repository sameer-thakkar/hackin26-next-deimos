// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import TopAttractionCarousel from 'Components/mobile/topAttractionCarousel';

import { ChevronRight } from 'Assets/svg/productCard';

import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsByPersonaId,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
export const TopAttractionSectionWrapper = styled.div<{
	$hasTransparentBackground: boolean;
}>`
	margin-top: 1.5rem;
	width: 100%;
	${({ isCategoriesPage }) =>
		!isCategoriesPage && `background: ${colors.GREY['F8']}`};
	${({ $hasTransparentBackground }) =>
		$hasTransparentBackground && 'background: transparent'};

	.view-all-link-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

export const FeedSectionHeader = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 1.5rem 0.75rem 1.5rem;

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
			margin-left: 0.25rem;
			width: 0.75rem;
			height: 0.75rem;
		}
	}
`;

export const SectionContainer = styled.div`
	${({ isCategoriesPage }) =>
		!isCategoriesPage && `padding-top: 2rem; padding-bottom: 0.75rem`};
	display: flex;
	flex-direction: column;
`;

type TopAttractionSectionProps = {
	cityName?: string;
	cityCode?: string;
	personaId?: number;
	lang?: string;
	isGlobalHomePage?: boolean;
	isCategoriesPage?: boolean;
	hasTransparentBackground?: boolean;
	showCityNameInHeading?: boolean;
	attractionsCountLimit?: number;
};

const TopAttractionSection = ({
	cityCode,
	cityName,
	personaId,
	lang,
	isGlobalHomePage,
	isCategoriesPage,
	currentCollectionId,
	collectionIds,
	onScrollIntoView,
	hasTransparentBackground = false,
	showCityNameInHeading = true,
	attractionsCountLimit,
}: TopAttractionSectionProps) => {
	const isCityBasedEntity = !(
		!cityCode ||
		(cityCode && cityCode === GLOBAL_CITY_CODE)
	);
	const updatedCollectionIds = collectionIds?.length
		? collectionIds?.filter(
				collectionId => collectionId !== currentCollectionId,
		  )
		: [];
	const pageHeading =
		!cityCode || isGlobalHomePage
			? strings.TOP_ATTRACTION.GLOBAL
			: showCityNameInHeading
			? strings.formatString(strings.TOP_ATTRACTION.CITY, cityName)
			: strings.TOP_ATTRACTION.NO_CITY;
	const sectionIdentifier = createSanitisedIdentifer(pageHeading);

	return (
		<Conditional if={!collectionIds || updatedCollectionIds?.length > 0}>
			<TopAttractionSectionWrapper
				isCategoriesPage={isCategoriesPage}
				$hasTransparentBackground={hasTransparentBackground}
			>
				<SectionContainer isCategoriesPage={isCategoriesPage}>
					<TrackScrollIntoView callback={onScrollIntoView}>
						<FeedSectionHeader className='core-section-header-container'>
							<LH2 className={'heading-text'}>{pageHeading}</LH2>
							<Conditional
								if={isCityBasedEntity || isGlobalHomePage}
							>
								<Link
									href={
										isGlobalHomePage
											? `${
													lang && lang !== 'en'
														? `/${lang}`
														: ''
											  }/collections/`
											: getAllPlacesToVisitURL({
													lang,
													cityCode,
											  })
									}
									passHref
									className='view-all-link'
									rel='noopener noreferrer'
								>
									<div className='view-all-link-container'>
										<LSpan className='view-all-link-text'>
											{strings.CMN_SEE_ALL}
										</LSpan>
										<ChevronRight />
									</div>
								</Link>
							</Conditional>
						</FeedSectionHeader>
					</TrackScrollIntoView>
					<TopAttractionCarousel
						lang={lang}
						cityCode={cityCode || GLOBAL_CITY_CODE}
						personaId={personaId}
						isCategoriesPage={isCategoriesPage}
						currentCollectionId={currentCollectionId}
						showAllCards={isGlobalHomePage}
						attractionsCountLimit={attractionsCountLimit}
						parentIdentifier={sectionIdentifier}
					/>
				</SectionContainer>
			</TopAttractionSectionWrapper>
		</Conditional>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { categoryId, subCategoryId, cityCode, personaId } = ownProps;
	let collectionIds;

	if (subCategoryId)
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	else if (categoryId)
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
	else if (personaId)
		collectionIds = getCollectionCardIdsByPersonaId(
			state,
			cityCode,
			personaId,
		);
	else collectionIds = getCollectionCardIdsByCityCode(state, cityCode);

	return { collectionIds };
};

export default connect(mapStateToProps)(TopAttractionSection);
