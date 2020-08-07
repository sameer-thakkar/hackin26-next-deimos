/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
/* Components/Containers */
import EmbedSvg from 'Components/common/embedSVG';
import Conditional from 'Components/common/conditional';
/* Actions */
import { openSafetyDetailsModal } from 'Actions/safetyDetails';
/* Constants */
import { strings } from 'Constants/strings';
import { SAFETY_BANNERS_TYPE } from 'Constants/constants';

/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
/* SVG */
import ProductPageSvg from 'Static/svg/product-page.svg';
import TourListPageSVG from 'Static/svg/feed-page.svg';

const StyledSafeBanner = styled.div`
	display: grid;
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'min-content auto auto'
			: 'auto 1fr auto'};
	grid-gap: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ||
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? '1em'
			: '2.8em'};
	justify-content: left;
	padding: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? '1.6em 2.4em'
			: '1.6em 2.8em'};
	align-items: center;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.4em;
	grid-row-gap: 0.8em;
	cursor: pointer;
	margin-bottom: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? '0' : '4.8em'};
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
		grid-template-columns: ${({ bannerType, isMobile }) =>
			bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
				? 'auto 1fr auto'
				: 'auto 1fr'};
		justify-content: left;
		grid-gap: 0.8em;
		.shield-icon {
			height: 2.4em;
			width: 2.4em;
			grid-row: 1;
			grid-column: 1 / 2;
		}
		margin: 1.6em;
		padding: 1.6em;
	}
`;

const Heading = styled.div`
	font-family: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? fonts.AVENIR
			: fonts.GRAPHIK};
	font-weight: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE
			? fonts.FONT_WEIGHT.NORMAL
			: fonts.FONT_WEIGHT.SEMI_BOLD};
	font-size: 1.6em;
	color: ${colors.DARK_BLUE};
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
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE ? 'none' : '55%'};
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
	font-family: ${fonts.AVENIR};
	font-size: 1.6em !important;
	line-height: 1.629em !important;
	color: ${colors.DARK_BLUE};
	font-weight: ${({ bold }) =>
		bold ? fonts.FONT_WEIGHT.SEMI_BOLD : fonts.FONT_WEIGHT.NORMAL};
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
	color: ${colors.GREEN_3};
	font-family: ${fonts.AVENIR};
	font-style: ${fonts.FONT_WEIGHT.NORMAL};
	font-weight: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? 300 : 800};
	font-size: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? '1.2em' : '1.6em'};
	line-height: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE ? 1 : 1};
	grid-template-columns: ${({ bannerType }) =>
		bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
			? 'auto 1fr'
			: 'auto auto'};
	align-items: center;
	grid-column-gap: 0.5em;
	height: max-content;
	svg {
		height: 0.833em;
		width: 0.41em;
		fill: ${colors.GREEN_3};
	}
	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		justify-content: left;
		margin-top: 0.4em;
		font-size: 1.2em;
		grid-column-gap: 0.8em;
		grid-row: ${({ bannerType, isMobile }) =>
			bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
				? '1'
				: '3'};
		grid-column: ${({ bannerType, isMobile }) =>
			bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
				? '3 / 3'
				: '1 / 3'};
		svg {
			height: ${({ bannerType, isMobile }) =>
				bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
					? '1.11em'
					: '0.69em'};
			width: ${({ bannerType, isMobile }) =>
				bannerType === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
					? '0.55em'
					: '0.34em'};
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
			<EmbedSvg
				className='shield-icon'
				path={TourListPageSVG}
				symbolID='green-shield'
			/>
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
				</Description>
			</Conditional>
			<KnowMore bannerType={type} isMobile={isMobile}>
				{type === SAFETY_BANNERS_TYPE.CATEGORY_PAGE && isMobile
					? ''
					: strings.SAFE_EXPERIENCE.CTA_TEXT}
				<EmbedSvg
					className='chevron'
					path={ProductPageSvg}
					symbolID='green-chevron'
				/>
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

const mapDispatchToProps = {
	onOpenSafetyDetailsModal: openSafetyDetailsModal,
};

export default connect(null, mapDispatchToProps)(SafeBanner);
