/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import ProductCardComp from 'Components/common/productCardComponent';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import htmlSection from 'Components/common/htmlSection';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { getProductCard } from 'Utils/stateUtils';
import { trackButtonClick } from 'Utils/analytics';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { getApiString } from 'Utils/urlUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { EN } from 'Static/labels/english';

/* Assets */
import { ChevronRight } from 'Assets/svg/productCard';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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
	margin: 2.4em 1.6em 0 1.6em;
	.next-date {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_MEDIUM)};
	}
`;

const ShortSummarySection = styled.div`
	margin: 2.4em 1.6em 0 1.6em;
	#short-summary-section .html-content p {
		margin-top: 0;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const BookNowButton = styled.a`
	margin: 2.4em 1.6em 0 1.6em;

	&.link-wrapper {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 4.8em;
		width: calc(100% - 3.2em);
		background: ${colors.PURPS};
		border-radius: 0.8em;
		font-size: 10px;
		span.link-text {
			color: ${colors.WHITE};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		}
	}
`;

const TableText = styled.span`
	&.table-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
	}
	&.more-details {
		margin-right: 0.5714285714em;
	}
`;

const SectionContainer = styled.div`
	max-width: 120em;
	min-width: 100em;
	margin: 7.2em auto 0 auto;
	display: flex;
	flex-direction: column;
	width: 100%;
`;

const MoreDetailsLinkWrapper = styled.a`
	&.more-link-wrapper {
		font-size: 10px;
		line-height: 1em;
	}
`;

const MoreDetailsSection = styled.div`
	display: flex;
	margin: 2em 0 2.4em 0;
	justify-content: center;
	align-items: center;
	cursor: pointer;
`;

const SvgContainer = styled.div`
	width: 1.6em;
	height: 1.6em;
`;

const BookNowLink = ({ lang, id }) => {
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

const MoreDetailsLink = ({ urlSlug }) => {
	return (
		<MoreDetailsLinkWrapper href={urlSlug} className={'more-link-wrapper'}>
			<MoreDetailsSection>
				<TableText className={'table-text more-details'}>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS}
				</TableText>
				<SvgContainer>
					<ChevronRight className={'tick-icon'} />
				</SvgContainer>
			</MoreDetailsSection>
		</MoreDetailsLinkWrapper>
	);
};

const DescriptiveProductCard = ({
	id,
	fullWidthCards,
	lang,
	picksTourInfo,
}) => {
	const HtmlSection: any = htmlSection;
	const tourDetails = picksTourInfo[id];
	const urlSlug = tourDetails?.urlSlugs[getApiString(lang) || 'EN'];
	const shortSummary = tourDetails?.shortSummary;
	const nextAvailableDate = tourDetails?.nextAvailableDate;
	return (
		<DescriptiveProductCardWrapper>
			<ProductCardComp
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
					}, ${getHumanReadableDate(nextAvailableDate)}`}</LSpan>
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
			<BookNowLink lang={lang} id={id} />
			<MoreDetailsLink urlSlug={urlSlug} />
		</DescriptiveProductCardWrapper>
	);
};

DescriptiveProductCard.propTypes = {
	id: PropTypes.string,
	fullWidthCards: PropTypes.bool,
	lang: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const {
		comparisonTableInfo: { tourGroupIds: picksInfoIds },
	} = ownProps;
	let picksTourInfo = {};
	picksInfoIds.forEach(id => {
		picksTourInfo[id] = getProductCard(state, id);
	});
	return {
		picksInfoIds,
		picksTourInfo,
	};
};

export default connect(mapStateToProps)(DescriptiveProductCard);
