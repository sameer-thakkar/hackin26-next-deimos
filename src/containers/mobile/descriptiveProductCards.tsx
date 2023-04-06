
import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import htmlSection from 'Components/common/htmlSection';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProductCardComp, {
	Descriptor,
} from 'Components/common/productCardComponent';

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
	margin: 0 3.2em 2.4em 0;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 0.8rem;
	width: calc(100vw - 4.8rem);
`;

const NextAvailabilityDate = styled.div`
	margin: 0.4em 1.2rem 0 1.2rem;

	.next-date {
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const ShortSummarySection = styled.div`
	margin: 0 1.2rem 0 1.2rem;

	#short-summary-section .html-content p {
		margin-top: 0;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const Descriptors = styled.div`
	margin: 1.6rem 1.2rem 0;
`;

const BookNowButton = styled.a`
	margin: 2.4rem 1.2rem 0 1.2rem;

	&.link-wrapper {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 4.4rem;
		width: calc(100% - 2.4rem);
		background: ${colors.PURPS};
		border-radius: 0.8rem;
		padding: 1.1rem 0 1.3rem;

		span.link-text {
			color: ${colors.WHITE};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		}
	}
`;

const MoreDetailsLinkWrapper = styled.a``;

const MoreDetailsSection = styled.div`
	display: flex;
	margin: 0.8rem 1.2rem 1.2rem;
	padding: 1.1rem 0 1.3rem;
	border-radius: 0.8rem;
	background: ${colors.PURPS_LEVEL[10]};
	justify-content: center;
	align-items: center;
	cursor: pointer;

	span {
		color: ${colors.PURPS};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

const BookNowLink = ({ lang, id }: any) => {
	const booingFlowUrl = `/${
		lang && lang !== 'en' ? `${lang}/` : ''
	}book/${id}/select`;
	return (
		<BookNowButton
			className={'link-wrapper'}
			href={booingFlowUrl}
			onClick={() =>
				trackButtonClick({
					buttonText: EN.CBB_BOOK_NOW,
					intent: 'Book',
				})
			}
		>
			<LSpan className={'link-text'}>{strings.CBB_BOOK_NOW}</LSpan>
		</BookNowButton>
	);
};

const MoreDetailsLink = ({ urlSlug }: any) => {
	return (
		<MoreDetailsLinkWrapper href={urlSlug}>
			<MoreDetailsSection>
				<LSpan>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS}
				</LSpan>
			</MoreDetailsSection>
		</MoreDetailsLinkWrapper>
	);
};

const DescriptiveProductCard = ({
	id,
	fullWidthCards,
	lang,
	picksTourInfo,
}: any) => {
	const HtmlSection: any = htmlSection;
	const tourDetails = picksTourInfo[id];
	const urlSlug = tourDetails?.urlSlugs[getApiString(lang) || 'EN'];
	const shortSummary = tourDetails?.shortSummary;
	const { descriptors, listingAvailability } = tourDetails;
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
				// @ts-expect-error TS(2769): No overload matches this call.
				id={id}
				fullWidthCards={fullWidthCards}
				isTopPicks
				className={classNames({
					'full-width-mobile-card': fullWidthCards,
				})}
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
