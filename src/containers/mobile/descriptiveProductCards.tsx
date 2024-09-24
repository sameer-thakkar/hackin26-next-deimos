import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { css as pixieCss } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import htmlSection from 'Components/common/htmlSection';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComp from 'Components/common/productCardComponent';
import { Descriptor } from 'Components/common/productCardComponent/styles';

import { InstantConfirmationSvg } from 'Assets/svg/product';

import { trackButtonClick } from 'Utils/analytics';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { getDescriptorByType } from 'Utils/productUtils';
import { getProductCard } from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';

import { DESCRIPTORS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const DescriptiveProductCardWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin: 0 2rem 1.5rem 0;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 0.5rem;
	width: calc(100vw - 3rem);
`;

const NextAvailabilityDate = styled.div`
	margin: 0.25rem 0.75rem 0 0.75rem;

	.next-date {
		color: ${colors.BEACH1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const ShortSummarySection = styled.div`
	margin: 0 0.75rem 0 0.75rem;

	#short-summary-section .html-content p {
		margin-top: 0;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const Descriptors = styled.div`
	margin: 1rem 0.75rem 0;
`;

const buttonWrapperBookNow = pixieCss({
	marginTop: 'space.24',
	marginX: 'space.12',
});

const buttonWrapperMoreDetails = pixieCss({
	marginTop: 'space.8',
	marginX: 'space.12',
	marginBottom: 'space.12',
});

const BookNowLink = ({ lang, id }: any) => {
	const booingFlowUrl = `/${
		lang && lang !== 'en' ? `${lang}/` : ''
	}book/${id}/select`;
	return (
		<div className={buttonWrapperBookNow}>
			<Button
				as='anchor'
				href={booingFlowUrl}
				size={'medium'}
				primaryText={strings.CBB_BOOK_NOW}
				onClick={() =>
					trackButtonClick({
						buttonText: EN.CBB_BOOK_NOW,
						intent: 'Book',
					})
				}
				data-qa-marker={'descriptive-product-card-book-now'}
				data-qa-id={'descriptive-product-card-book-now'}
			/>
		</div>
	);
};

const MoreDetailsLink = ({ urlSlug }: any) => {
	return (
		<div className={buttonWrapperMoreDetails}>
			<Button
				as='anchor'
				href={urlSlug}
				size={'medium'}
				variant='tertiary'
				primaryText={
					strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS
				}
			/>
		</div>
	);
};

const DescriptiveProductCard = ({
	id,
	fullWidthCards,
	lang,
	picksTourInfo,
	parentIdentifier,
}: any) => {
	const HtmlSection: any = htmlSection;
	const tourDetails = picksTourInfo[id];
	const urlSlug = tourDetails?.urlSlugs[getApiString(lang) || 'EN'];
	const shortSummary = tourDetails?.shortSummary;
	const { descriptors } = tourDetails;
	// const nextAvailableDate = listingAvailability?.nextAvailableDateObject?.date;
	const nextAvailableDate = null; // To be reverted when pinned cards experiment is ended.
	const hasInstantConfirmation =
		getDescriptorByType({
			descriptorType: DESCRIPTORS.INSTANT_CONFIRMATION,
			descriptors,
		}) || false;
	const hasDescriptors = hasInstantConfirmation;

	return (
		<DescriptiveProductCardWrapper>
			<ProductCardComp
				id={id}
				fullWidthCards={fullWidthCards}
				isTopPicks
				className={classNames({
					'full-width-mobile-card': fullWidthCards,
				})}
				parentIdentifier={parentIdentifier}
			/>

			<Conditional if={nextAvailableDate}>
				<NextAvailabilityDate>
					<LSpan className='next-date'>{`${
						strings.COLLECTIONS_PAGE.COMPARISON_TABLE.NEXT_AVAILABLE
					}, ${getHumanReadableDate('')}`}</LSpan>
				</NextAvailabilityDate>
			</Conditional>
			<ShortSummarySection>
				{shortSummary ? (
					<HtmlSection
						id='short-summary-section'
						htmlContent={shortSummary}
					/>
				) : null}
			</ShortSummarySection>

			<Conditional if={hasDescriptors}>
				<Descriptors>
					<Conditional if={hasInstantConfirmation}>
						<Descriptor key={'instant-confirmation'}>
							<InstantConfirmationSvg />
							<LSpan className='descriptor-text'>
								{strings.PPD_INSTANT_CONFIRMATION}
							</LSpan>
						</Descriptor>
					</Conditional>
				</Descriptors>
			</Conditional>
			<BookNowLink lang={lang} id={id} />
			<MoreDetailsLink urlSlug={urlSlug} />
		</DescriptiveProductCardWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		comparisonTableInfo: { tourGroupIds: picksInfoIds },
	} = ownProps;
	let picksTourInfo = {};
	picksInfoIds.forEach((id: any) => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		picksTourInfo[id] = getProductCard(state, id);
	});
	return {
		picksInfoIds,
		picksTourInfo,
	};
};

export default connect(mapStateToProps)(DescriptiveProductCard);
