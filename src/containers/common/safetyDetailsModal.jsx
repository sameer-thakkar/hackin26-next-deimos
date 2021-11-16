/* Node Dependencies */
import React, { Component } from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Modal from 'Components/common/modal';
import Conditional from 'Components/common/conditional';
import SafeFlag from 'Components/common/safeFlag';
import SafetyMediaCarousel from 'Containers/common/safetyMediaCarousel';
import { getFontDetailsByLabel } from '@headout/aer';
/* Constants */
import { strings } from 'Constants/strings';
import {
	COUNTRY_CODES,
	DEFAULT_SAFETY_TYPES,
	SAFETY_BANNERS_TYPE,
	SAFETY_DETAILS_IMAGES,
} from 'Constants/constants';
/* Utilities */
import {
	getCurrentCountryCode,
	getHost,
	getItineraryProductId,
	getProduct,
	getSafetyDetailsModalStatus,
	getSafetyDetailsModalType,
} from 'Utils/stateUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getFilteredSafetyTags } from 'Utils/productUtils';
/* Actions */
import { closeSafetyDetailsModal } from 'Actions/safetyDetails';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { LightCancelIconSvg } from 'Assets/svg/feedPage';
import { withReducers } from 'Store/injectReducers';
import { safetyDetails } from 'Reducers/safetyDetails';
import { bookings } from 'Reducers/booking';

const SafetyDetailsModalContainer = styled.div`
	position: relative;
	overflow: scroll;
	height: 100vh;
`;

const CloseButton = styled.div`
	cursor: pointer;
	position: absolute;
	top: 4.5em;
	right: 4.5em;
	width: 2.8em;
	height: 2.8em;
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 9999;

	svg {
		fill: ${colors.BLACK};
		width: 2.1em;
		height: 2.1em;
	}

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		top: 1.6rem;
		right: 1.6rem;

		svg {
			fill: ${colors.BLACK};
			width: 1.6em;
			height: 1.6em;
		}
	}
`;

const SafetyDetailsWrapper = styled.div`
	padding: 3.2em 4em;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		padding: 1.6em 0;
		margin-top: 0;
	}
`;

const Heading = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	color: ${colors.GREY['44']};
	margin: 1em 0;
	max-width: 85%;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		max-width: 85%;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		padding: 0 1.6rem;
		margin: 0.2rem 0 1em;
	}
`;

const SubHeading = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	color: ${colors.GREY['44']};
	line-height: 2.4rem !important;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		line-height: 2rem !important;
		padding: 0 1.6rem;
	}
`;

const SafetyBadge = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
	grid-gap: 1.6rem;
	align-items: center;
	border: 1px solid ${colors.GREY.E2};
	padding: 1.6em 2.4em 1.6em 3.2em;
	margin-top: 2.4em;
	border-radius: 0.4em;
	background: ${colors.GREY.FE};

	.safe-flag {
		position: static;
	}

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		grid-template-rows: auto 1fr;
		grid-template-columns: auto auto;
		padding: 1.6rem;
		grid-gap: 1.6em;
		margin: 1.6em;

		.safe-flag {
			margin-left: 1.2em;
			grid-column: 1 / 2;
			grid-row: 1;
		}

		span {
			grid-row: 2;
			grid-column: 1 / 3;
		}
	}
`;

const SafetyBadgeText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
	color: ${colors.GREY['44']};
`;

const SafetyDetailsSection = styled.div`
	display: grid;
	margin: 4.8em 0;
	column-gap: 1.6em;
	row-gap: 0.8em;
	grid-template-rows: max-content auto;
	grid-template-areas:
		'heading image'
		'sub-heading image';

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		padding: 0 1.6em;
	}
`;

const SafetyHeading = styled.h2`
	grid-area: heading;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	color: ${colors.GREY['44']};

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const SafetyDescription = styled.span`
	grid-area: sub-heading;
	color: ${colors.GREY['44']};

	&.safety-description {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		&.safety-description {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}
`;

const SafetyImage = styled.img`
	width: 15.9em;
	height: 12em;
	grid-area: image;
	object-fit: cover;
	border-radius: 0.4em;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		width: 10.4em;
		height: 12em;
		object-fit: cover;
	}
`;

const AttentionStrip = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
	padding: 1.2rem 1.6rem;
	border-radius: 0.4rem;
	background-color: ${colors.GENTLE_WARN_BG};
	color: ${colors.GENTLE_WARN_FG};
	margin-top: -0.8rem;
	margin-bottom: 3.2rem;

	@media (max-width: 768px) ${({ isMobile }) => (isMobile ? ', all' : '')} {
		margin: 0rem 1.6rem 2.4rem;
	}
`;

const Divider = styled.hr`
	margin: 1.6rem;
	border-color: ${colors.GREY_DS.G7};
`;

class SafetyDetailsModal extends Component {
	onOutsideClick = () => {
		this.props.closeSafetyDetailsModal();
	};

	renderSafetyDetailsSection = (tags, isMobile) =>
		Object.entries(strings.SAFE_EXPERIENCE.MODAL.DETAILS).map(
			([key, { HEADING, DESCRIPTION }]) => (
				<Conditional if={tags?.includes(key)} key={key}>
					<SafetyDetailsSection>
						<SafetyHeading isMobile={isMobile}>
							{HEADING}
						</SafetyHeading>
						<SafetyDescription
							isMobile={isMobile}
							className='safety-description'
						>
							{DESCRIPTION}
						</SafetyDescription>
						<SafetyImage
							src={getImgixUrl({
								url: SAFETY_DETAILS_IMAGES[key],
								width: 200,
							})}
							isMobile={isMobile}
						/>
					</SafetyDetailsSection>
				</Conditional>
			),
		);

	render() {
		const { modalStatus, product, bannerType, countryCode } = this.props;
		const isMobile = !PlatformUtils.isDesktop();
		const isExperiencePageBanner =
			bannerType === SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE;
		if (!product && isExperiencePageBanner) return null;
		let tags = DEFAULT_SAFETY_TYPES;
		let ifMediaImages;
		if (isExperiencePageBanner) {
			const { allTags, media } = product;
			if (media) ifMediaImages = media.get('safetyImages').size > 0;
			tags = getFilteredSafetyTags(allTags);
		}

		return (
			<div onClick={this.onOutsideClick}>
				<Modal
					open={modalStatus}
					containerClassName={'right-end-modal'}
					contentClassName={
						PlatformUtils.isDesktop()
							? 'large-fixed-width'
							: 'full-width'
					}
				>
					<SafetyDetailsModalContainer>
						<CloseButton
							className='close-button'
							onClick={this.onOutsideClick}
							isMobile={isMobile}
						>
							<LightCancelIconSvg />
						</CloseButton>
						<SafetyDetailsWrapper>
							<Heading isMobile={isMobile}>
								{isExperiencePageBanner
									? strings.SAFE_EXPERIENCE.MODAL
											.HEADING_PRODUCT
									: strings.SAFE_EXPERIENCE.MODAL.HEADING}
							</Heading>
							<Conditional if={isMobile}>
								<Divider />
							</Conditional>
							<Conditional
								if={countryCode === COUNTRY_CODES.FR.ISO2}
							>
								<AttentionStrip>
									{
										strings.SAFE_EXPERIENCE.EU_DESCRIPTION
											.TEXT
									}
								</AttentionStrip>
							</Conditional>
							<Conditional
								if={countryCode === COUNTRY_CODES.IT.ISO2}
							>
								<AttentionStrip>
									{
										strings.SAFE_EXPERIENCE.IT_DESCRIPTION
											.TEXT
									}
								</AttentionStrip>
							</Conditional>
							<SubHeading
								className='info-sub-heading'
								isMobile={isMobile}
							>
								{isExperiencePageBanner
									? strings.SAFE_EXPERIENCE.MODAL
											.SUB_HEADING_PRODUCT
									: strings.SAFE_EXPERIENCE.MODAL.SUB_HEADING}
							</SubHeading>
							<Conditional
								if={
									!isExperiencePageBanner ||
									(isExperiencePageBanner && !ifMediaImages)
								}
							>
								<SafetyBadge isMobile={isMobile}>
									<SafeFlag
										shadow
										isModal
										isMobile={isMobile}
									/>
									<SafetyBadgeText isMobile={isMobile}>
										{
											strings.SAFE_EXPERIENCE.MODAL
												.BATCH_DESCRIPTION
										}
									</SafetyBadgeText>
								</SafetyBadge>
							</Conditional>
							<Conditional
								if={
									bannerType ===
										SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE &&
									ifMediaImages
								}
							>
								<SafetyMediaCarousel product={product} />
							</Conditional>
							{this.renderSafetyDetailsSection(tags, isMobile)}
						</SafetyDetailsWrapper>
					</SafetyDetailsModalContainer>
				</Modal>
			</div>
		);
	}
}

SafetyDetailsModal.propTypes = {
	location: PropTypes.object,
	host: PropTypes.string,
	modalStatus: PropTypes.bool,
	closeSafetyDetailsModal: PropTypes.func,
	product: PropTypes.object,
	params: PropTypes.object,
	bannerType: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => ({
	host: getHost(state),
	location: ownProps.router,
	modalStatus: getSafetyDetailsModalStatus(state),
	params: ownProps.router.query,
	product: getProduct(
		state,
		ownProps.router.query.id ||
			getItineraryProductId(state, ownProps.router.query.piid),
	),
	bannerType: getSafetyDetailsModalType(state),
	countryCode: getCurrentCountryCode(state),
});

const mapDispatchToProps = {
	closeSafetyDetailsModal,
};

const reducers = {
	safetyDetails,
	bookings,
};

const SafetyDetailsModalElem = withRouter(
	withReducers(
		connect(mapStateToProps, mapDispatchToProps)(SafetyDetailsModal),
		reducers,
	),
);

export default SafetyDetailsModalElem;
