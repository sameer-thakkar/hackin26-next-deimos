/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { getFontDetailsByLabel } from '@headout/aer';
import Conditional from 'Components/common/conditional';
/* Actions */
import { openSafetyDetailsModal } from 'Actions/safetyDetails';
/* Constants */
import { strings } from 'Constants/strings';
import { SAFETY_BANNERS_TYPE } from 'Constants/constants';
/* Typography*/
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
/* Assets */
import { GreenShieldSvg } from 'Assets/svg/feedPage';
import { ChevronSvg } from 'Assets/svg/productPage';
import {
	getSafetyBannerDescription,
	getSafetyBannerHeading,
} from 'Utils/safetyLabelUtils';
import { getCurrentCountryCode } from 'Utils/stateUtils';

const StyledSafeBanner = styled.div`
	display: grid;
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'min-content auto auto'
			: 'auto 1fr auto'};
	grid-gap: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? '1rem' : '2.4rem'};
	justify-content: stretch;
	padding: 1.6rem 2.4rem;
	align-items: center;
	background: ${colors.GREY_DS.G8};
	border-radius: 0.8em;
	grid-row-gap: 0.8em;
	cursor: pointer;
	margin-bottom: 6rem;

	.shield-icon {
		height: 2.4em;
		width: 2.4em;
		grid-row: ${({ bannerType }) =>
			bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? '1' : '1 / 3'};
		grid-column: 1;
		${({ bannerType, isMobile }) =>
			bannerType === SAFETY_BANNERS_TYPE.CITY_PAGE && !isMobile
				? `
					height: 4em;
					width: 4em;
				`
				: ''}
	}

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		grid-template-columns: auto 1fr;
		justify-content: left;
		grid-gap: 0.8em;
		margin: ${({ bannerType }) =>
			bannerType === SAFETY_BANNERS_TYPE.CITY_PAGE
				? '1.2rem 2.4rem 1.6rem'
				: '1.6rem 2.4rem'};
		padding: 1.6em;
		.shield-icon {
			height: 2.4em;
			width: 2.4em;
			grid-row: 1;
			grid-column: 1 / 2;
		}
	}
`;

const Heading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.GREY_DS.G2};
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? `
			max-width: 85%;
			grid-row: 1;
			grid-column: 2;
		`
			: ''};

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		grid-row: 1;
		grid-column: 2 / 3;
	}
`;

const Description = styled.div`
	max-width: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? 'none' : '65%'};
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? `
			grid-row: 2;
    		grid-column: 1 / 3;
    		max-width: 90%;
		`
			: ''};

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		grid-row: 2;
		max-width: unset;
		grid-column: 1 / 3;
	}
`;

const DescriptionText = styled.span`
	color: ${colors.GREY_DS.G2};

	&.description-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		font-size: 1.2em !important;
	}
`;

const KnowMore = styled.div`
	grid-row: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? '1/ 3' : '1 / 3'};
	grid-column: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? '3' : '3'};
	display: grid;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'auto 1fr'
			: 'auto auto'};
	align-items: center;
	grid-column-gap: 0.4rem;
	height: max-content;
	justify-self: end;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		justify-content: left;
		justify-self: left;
		grid-column-gap: 0.8em;
		grid-row: 3;
		grid-column: 1 / 3;
		text-decoration: underline;
		margin-top: -0.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		${({ hasExternalLink }) => (hasExternalLink ? 'display: none;' : '')}

		svg {
			display: none;
		}
	}
`;

const ExternalLink = styled.a`
	&& {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		text-decoration: underline;
	}

	@media (max-width: 768px) {
		&& {
			font-size: inherit;
		}
	}
`;

const getDescriptionText = description =>
	Object.entries(description).map(([key, text]) => {
		const isBoldSection = key === Object.keys(description)[1];
		return (
			<DescriptionText
				key={key}
				bold={isBoldSection}
				className='description-text'
			>
				{text}
			</DescriptionText>
		);
	});

const SafeBanner = ({
	type,
	isMobile = false,
	onOpenSafetyDetailsModal,
	countryCode,
}) => {
	const {
		TEXT: description,
		CTA_URL: safetyCtaURL,
	} = getSafetyBannerDescription({
		countryCode,
		type,
	});
	const heading = getSafetyBannerHeading(countryCode);

	return (
		<StyledSafeBanner
			bannerType={type}
			isMobile={isMobile}
			onClick={() => onOpenSafetyDetailsModal(type)}
		>
			<GreenShieldSvg className='shield-icon' />
			<Heading bannerType={type} isMobile={isMobile}>
				{heading}
			</Heading>
			<Conditional if={description}>
				<Description bannerType={type} isMobile={isMobile}>
					{type === SAFETY_BANNERS_TYPE.CITY_PAGE &&
					typeof description !== 'string' ? (
						getDescriptionText(description)
					) : (
						<DescriptionText
							isMobile={isMobile}
							className='description-text'
						>
							{description}{' '}
							{safetyCtaURL ? (
								<ExternalLink
									onClick={e => {
										e.stopPropagation();
									}}
									href={safetyCtaURL}
									target='_blank'
								>
									{strings.SAFE_EXPERIENCE.DESCRIPTION_CTA}
								</ExternalLink>
							) : null}
						</DescriptionText>
					)}
				</Description>
			</Conditional>
			<KnowMore
				bannerType={type}
				isMobile={isMobile}
				hasExternalLink={safetyCtaURL}
			>
				{strings.SAFE_EXPERIENCE.CTA_TEXT}
				<ChevronSvg className='chevron' />
			</KnowMore>
		</StyledSafeBanner>
	);
};

SafeBanner.propTypes = {
	heading: PropTypes.string,
	description: PropTypes.string,
	type: PropTypes.string,
	isMobile: PropTypes.bool,
	openSafetyDetailsModal: PropTypes.func,
};

const mapStateToProps = state => ({
	countryCode: getCurrentCountryCode(state),
});

const mapDispatchToProps = {
	onOpenSafetyDetailsModal: openSafetyDetailsModal,
};

export default connect(mapStateToProps, mapDispatchToProps)(SafeBanner);
