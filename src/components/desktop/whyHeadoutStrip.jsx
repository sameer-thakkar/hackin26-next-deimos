import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { CustomerSupportLogoSvg } from 'Assets/svg/trust/CustomerSupportLogoSvg';
import { FeatureMediaSvg } from 'Assets/svg/trust/FeatureMediaSvg';
import { HappyCustomersSvg } from 'Assets/svg/trust/HappyCustomersSvg';
import { TrustpilotLogoSvg } from 'Assets/svg/trust/TrustpilotLogoSvg';

import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig, getHost } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const StripContainerStyled = styled.div`
	display: flex;
	flex-direction: column;
	background: ${colors.WHITE};
	padding: 4rem 0;
	margin-top: 5.6rem;
	min-width: 112rem;
	max-width: 120rem;
	margin: 5.6rem auto;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}

	.content {
		display: flex;
		justify-content: space-between;
		margin: 6.4rem 0 0;

		.why-block {
			display: flex;
			flex-direction: column;
			width: 28.2em;

			.block-svg {
				margin-bottom: 1.2rem;
			}

			.block-title {
				margin-bottom: 0.4rem;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			}

			.block-description {
				color: ${colors.GREY_DS.G3};
				display: inline-block;
				word-wrap: break-word;
				white-space: normal;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			}
		}
	}
`;

const WhyHeadoutStrip = props => {
	const getSvg = symbol => {
		switch (symbol) {
			case 'happy-customers':
				return <HappyCustomersSvg className='block-svg' />;
			case 'trustpilot-logo':
				return <TrustpilotLogoSvg className='block-svg' />;
			case 'feature-media':
				return <FeatureMediaSvg className='block-svg' />;
			default:
				return <CustomerSupportLogoSvg className='block-svg' />;
		}
	};

	const getWhyBlock = (symbol, title, description) => {
		return (
			<div className='why-block'>
				{getSvg(symbol)}
				<LSpan className='block-title'>{title}</LSpan>
				<LSpan className='block-description'>{description}</LSpan>
			</div>
		);
	};

	const shouldHideStrip = () => {
		const { router: location, host, showWhyHeadoutBlock } = props;
		return (
			host.startsWith('book.') ||
			!showWhyHeadoutBlock ||
			doesCurrentRouteIncludeString('svg-tours', location) ||
			doesCurrentRouteIncludeString('seatmap-tours', location) ||
			doesCurrentRouteIncludeString('help', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location) ||
			doesCurrentRouteIncludeString('bilink-generator', location)
		);
	};

	if (!PlatformUtils.isDesktop() || shouldHideStrip()) {
		return null;
	}

	return (
		<StripContainerStyled>
			<LSpan className='title'>{strings.GWHS_TITLE_DESKTOP}</LSpan>
			<div className='content'>
				{getWhyBlock(
					'happy-customers',
					strings.GWHS_ITEMS_DESKTOP[0].title,
					strings.GWHS_ITEMS_MOBILE[0].description,
				)}
				{getWhyBlock(
					'trustpilot-logo',
					'4.4/5',
					strings.GWHS_ITEMS_MOBILE[1].description,
				)}
				{getWhyBlock(
					'feature-media',
					strings.GWHS_ITEMS_DESKTOP[2].title,
					strings.GWHS_ITEMS_DESKTOP[2].description,
				)}
				{getWhyBlock(
					'customer-support-logo',
					strings.GWHS_ITEMS_DESKTOP[3].title,
					strings.GWHS_ITEMS_DESKTOP[3].description,
				)}
			</div>
		</StripContainerStyled>
	);
};

WhyHeadoutStrip.propTypes = {
	footerMode: PropTypes.bool,
	host: PropTypes.string,
	location: PropTypes.object,
	showWhyHeadoutBlock: PropTypes.bool,
};

const mapStateToProps = state => ({
	host: getHost(state),
	showWhyHeadoutBlock: getDomainConfig(state)?.['showWhyHeadoutBlock'],
});

export default withRouter(connect(mapStateToProps, null)(WhyHeadoutStrip));
