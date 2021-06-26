/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import Conditional from 'Components/common/conditional';
/* Actions */
import { openSafetyDetailsModal } from 'Actions/safetyDetails';
/* Constants */
import { strings } from 'Constants/strings';
import { SAFETY_BANNERS_TYPE } from 'Constants/constants';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
/* Assets */
import { GreenShieldSvg } from 'Assets/svg/feedPage';

const StyledSafeBanner = styled.div`
	background-color: ${colors.FADED_GREEN};
	display: grid;
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'min-content auto auto'
			: 'auto 1fr auto'};
	grid-gap: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ||
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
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
	margin-bottom: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? '0' : '3em'};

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
			grid-template-columns: ${({ bannerType, isMobile }) =>
				bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
					? 'auto 1fr auto'
					: 'auto 1fr'};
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
	font-family: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? fonts.AVENIR
			: fonts.HALYARD.DISPLAY};
	font-weight: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? fonts.FONT_WEIGHT.NORMAL
			: fonts.FONT_WEIGHT.MEDIUM};
	font-size: 1.5em;
	letter-spacing: 0.06rem;
	color: ${colors.GREY['44']};
	line-height: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? '1em' : '1.5em'};
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? `
			grid-row: 1 / 3;
		`
			: ''};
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
	max-width: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? 'none' : '65%'};
	${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? `
			grid-row: 2;
    		grid-column: span 2;
    		max-width: 95%;
		`
			: ''};

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			grid-row: 2;
			max-width: unset;
			grid-column: 1 / 3;
		}
	}
`;

const DescriptionText = styled.span`
	font-family: ${fonts.HALYARD.TEXT};
	margin-right: 0.8rem;
	font-weight: ${fonts.FONT_WEIGHT.LIGHT} !important;
	font-size: 1.4rem !important;
	line-height: 2.2rem !important;
	color: ${colors.GREY['44']};
	font-weight: ${({ bold }) =>
		bold ? fonts.FONT_WEIGHT.SEMI_BOLD : fonts.FONT_WEIGHT.NORMAL};

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			font-size: 1.2em !important;
		}
	}
`;

const KnowMore = styled.div`
	display: inline-block;
	/* margin-left: 0.4rem; */
	text-decoration: underline;
	color: ${colors.GREEN_3};
	font-family: ${fonts.HALYARD.TEXT};
	font-style: ${fonts.FONT_WEIGHT.NORMAL};
	font-weight: 300;
	font-size: 1.2rem;
	line-height: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? 1 : 1.57};

	@media (max-width: 768px) {
		${({ isMobile }) => (isMobile ? ', all' : '')} {
			justify-content: left;
			margin-top: 0.4em;
			font-size: 1.2em;
		}
	}
`;

const getDescriptionText = description =>
	Object.entries(description).map(([key, text]) => {
		const isBoldSection = key === Object.keys(description)[1];
		return (
			<DescriptionText key={key} bold={isBoldSection}>
				{text}
			</DescriptionText>
		);
	});

const SafeBanner = ({
	heading,
	description,
	type,
	isMobile = false,
	onOpenSafetyDetailsModal,
}) => {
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
					{type === SAFETY_BANNERS_TYPE.CITY_PAGE ? (
						getDescriptionText(description)
					) : (
						<DescriptionText isMobile={isMobile}>
							{description}
						</DescriptionText>
					)}
					<KnowMore bannerType={type} isMobile={isMobile}>
						{type === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
							? ''
							: strings.SAFE_EXPERIENCE.CTA_TEXT}
					</KnowMore>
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

const mapDispatchToProps = {
	onOpenSafetyDetailsModal: openSafetyDetailsModal,
};

export default connect(null, mapDispatchToProps)(SafeBanner);
