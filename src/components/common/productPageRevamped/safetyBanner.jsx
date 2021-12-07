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
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
/* Assets */
import { GreenShieldSvg } from 'Assets/svg/feedPage';
import {
	getSafetyBannerDescription,
	getSafetyBannerHeading,
} from 'Utils/safetyLabelUtils';
import { getCurrentCityCode, getCurrentCountryCode } from 'Utils/stateUtils';
import { getRegionalSafetyDescription } from 'Utils/prismicUtils';
import RichContent, { Hyperlink, Paragraph } from '../slices/richContent';
import { RichText } from 'prismic-reactjs';

const StyledSafeBanner = styled.div`
	background-color: ${colors.GREY_DS.G8};
	display: grid;
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'min-content auto'
			: 'auto 1fr auto'};
	grid-gap: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? '0.8rem'
			: '2.8em'};
	justify-content: left;
	padding: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? '1.6em'
			: '1.6em 2.8em'};
	align-items: center;
	border-radius: 1.2em;
	grid-row-gap: 0.8em;
	cursor: pointer;
	margin-bottom: 3em;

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
	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			grid-template-columns: ${({ isMobile }) =>
				isMobile ? 'auto 1fr auto' : 'auto 1fr'};
			justify-content: left;
			grid-gap: 0.8em;
			margin: 1.6em 0 2.4em;
			padding: 1.6em;
			.shield-icon {
				height: 2.4em;
				margin-left: -0.1rem;
				width: 2.4em;
				grid-row: 1;
				grid-column: 1 / 2;
			}
		}
	}
`;

const Heading = styled.div`
	&,
	${Paragraph} {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY['44']};
	}
	margin-top: -0.4rem;
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? `
			max-width: 90%;
			grid-row: 1;
			grid-column: 2;
		`
			: ''};
	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			grid-row: 1;
			grid-column: 2 / 3;
		}
	}
`;

const Description = styled.div`
	max-width: ${({ maxWidth }) => (maxWidth ? `${maxWidth}%` : 'initial')};
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? `
			grid-row: 2;
    		grid-column: span 2;
		`
			: ''};
	${Paragraph} {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		a,
		${Hyperlink} {
			text-decoration: underline;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			:visited {
				color: ${colors.GREY_DS.G2};
			}
			:hover {
				color: ${colors.GREY_DS.G2};
			}
		}
	}

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			grid-row: 2;
			max-width: unset;
			grid-column: 1 / 3;
		}
	}
`;

const DescriptionText = styled.span`
	margin-right: 0.8rem;
	color: ${colors.GREY['44']};

	&.description-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			font-size: 1.2em !important;
		}
	}
`;

const KnowMore = styled.div`
	display: inline-block;
	text-decoration: underline;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			justify-content: left;
			margin-top: 0.4em;
			font-size: 1.2em;
		}
	}
`;

const ExternalLink = styled.a`
	&& {
		text-decoration: underline;
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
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
	cityCode,
	prismicBannerCopy,
}) => {
	const { TEXT: description, CTA_URL: safetyCtaURL } =
		getSafetyBannerDescription({
			countryCode,
			type,
			cityCode,
		});

	const heading = getSafetyBannerHeading(countryCode);

	const finalHeading = RichText.asText(prismicBannerCopy?.heading)?.length ? (
		<RichContent render={prismicBannerCopy?.heading} />
	) : (
		heading
	);

	const externalCtaEl = safetyCtaURL ? (
		<ExternalLink
			onClick={e => {
				e.stopPropagation();
			}}
			href={safetyCtaURL}
			target='_blank'
		>
			{' '}
			{strings.SAFE_EXPERIENCE.DESCRIPTION_CTA}
		</ExternalLink>
	) : null;
	const prismicDescriptionText = RichText.asText(
		prismicBannerCopy?.description,
	);
	const prismicDescription = prismicDescriptionText?.length ? (
		<RichContent render={prismicBannerCopy?.description} />
	) : null;

	return (
		<StyledSafeBanner
			bannerType={type}
			isMobile={isMobile}
			onClick={() => onOpenSafetyDetailsModal(type)}
		>
			<GreenShieldSvg className='shield-icon' />
			<Heading bannerType={type} isMobile={isMobile}>
				{finalHeading}
			</Heading>
			<Conditional if={description || prismicBannerCopy?.description}>
				<Description
					bannerType={type}
					isMobile={isMobile}
					maxWidth={
						prismicDescriptionText?.length > 200
							? 85
							: type === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
							? 70
							: 65
					}
				>
					<Conditional if={!prismicBannerCopy?.description}>
						{type === SAFETY_BANNERS_TYPE.CITY_PAGE ? (
							getDescriptionText(description)
						) : (
							<DescriptionText
								isMobile={isMobile}
								className='description-text'
							>
								{description}
							</DescriptionText>
						)}
						{externalCtaEl}
						<Conditional if={!safetyCtaURL}>
							<KnowMore bannerType={type} isMobile={isMobile}>
								{strings.SAFE_EXPERIENCE.CTA_TEXT}
							</KnowMore>
						</Conditional>
					</Conditional>
					{prismicDescription}
				</Description>
			</Conditional>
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

const mapStateToProps = state => {
	const countryCode = getCurrentCountryCode(state);
	const cityCode = getCurrentCityCode(state);

	return {
		countryCode,
		cityCode,
		prismicBannerCopy: getRegionalSafetyDescription({
			state,
			cityCode,
			countryCode,
		}),
	};
};

const mapDispatchToProps = {
	onOpenSafetyDetailsModal: openSafetyDetailsModal,
};

export default connect(mapStateToProps, mapDispatchToProps)(SafeBanner);
