import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import EmbedSvg from '../common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import PlatformUtils from 'Utils/platformUtils';
import TrustSvg from 'Static/svg/trust.svg';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { getDomainConfig, getHost } from 'Utils/stateUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
				height: 9.2rem;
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

class WhyHeadoutStrip extends React.Component {
	static propTypes = {
		footerMode: PropTypes.bool,
		host: PropTypes.string,
		location: PropTypes.object,
		showWhyHeadoutBlock: PropTypes.bool,
	};

	getWhyBlock = (symbol, title, description) => {
		return (
			<div className='why-block'>
				<EmbedSvg
					className='block-svg'
					path={TrustSvg}
					symbolID={symbol}
				/>
				<LSpan className='block-title'>{title}</LSpan>
				<LSpan className='block-description'>{description}</LSpan>
			</div>
		);
	};

	shouldHideStrip = () => {
		const { router: location, host, showWhyHeadoutBlock } = this.props;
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

	render() {
		if (!PlatformUtils.isDesktop() || this.shouldHideStrip()) {
			return null;
		}

		return (
			<StripContainerStyled>
				<LSpan className='title'>{strings.GWHS_TITLE_DESKTOP}</LSpan>
				<div className='content'>
					{this.getWhyBlock(
						'happy-customers',
						strings.GWHS_ITEMS_DESKTOP[0].title,
						strings.GWHS_ITEMS_MOBILE[0].description,
					)}
					{this.getWhyBlock(
						'trustpilot-logo',
						'4.4/5',
						strings.GWHS_ITEMS_MOBILE[1].description,
					)}
					{this.getWhyBlock(
						'feature-media',
						strings.GWHS_ITEMS_DESKTOP[2].title,
						strings.GWHS_ITEMS_DESKTOP[2].description,
					)}
					{this.getWhyBlock(
						'customer-support-logo',
						strings.GWHS_ITEMS_DESKTOP[3].title,
						strings.GWHS_ITEMS_DESKTOP[3].description,
					)}
				</div>
			</StripContainerStyled>
		);
	}
}

const mapStateToProps = state => ({
	host: getHost(state),
	showWhyHeadoutBlock: getDomainConfig(state, ['showWhyHeadoutBlock']),
});

export default withRouter(connect(mapStateToProps, null)(WhyHeadoutStrip));
