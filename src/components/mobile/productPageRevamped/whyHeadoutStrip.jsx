import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import {
	AppleLogoSvg,
	MedalSvg,
	TrustpilotLogoSvg,
	TrustpilotStarsSvg,
} from 'Assets/svg/trust';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const StripContainer = styled.div`
	display: flex;
	flex-direction: column;
	background: ${colors.GREY.F7};
	max-width: 100%;
`;

const Title = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	margin-top: 1em;
	font-weight: 500;
	font-size: 2em;
	text-align: center;
`;

const Content = styled.div`
	display: flex;
	margin: 3.2em 0;
`;

const WhyBlock = styled.div`
	display: flex;
	flex-direction: column;
	width: 33%;
	align-items: center;

	.block-svg {
		max-width: 8.2em;
		height: 3.2em;
	}
`;

const BlockTitle = styled.span`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 1.3em;
	padding: 1em 0;
	text-align: center;
	span {
		word-wrap: break-word;
	}

	.block-svg {
		width: 4.2em;
		height: 1em !important;
	}
`;

const TrustPilotStars = styled.span`
	display: flex;
	align-items: center;
`;

const TrustPilotStarsText = styled.div`
	margin-right: 0.25em;
`;

const BlockDescription = styled.div`
	color: ${colors.GREY['9A']};
	display: inline-block;
	word-wrap: break-word;
	white-space: normal;
	text-align: center;
	font-size: 1.2em;
	width: 9em;
	padding: 0 0.5em;
`;

const WhyHeadoutSvg = ({ svgSymbol, className }) => {
	if (svgSymbol === 'medal') {
		return <MedalSvg className={className} />;
	} else if (svgSymbol === 'trustpilot-logo') {
		return <TrustpilotLogoSvg className={className} />;
	} else {
		return <AppleLogoSvg className={className} />;
	}
};

const WhyHeadoutStrip = ({ showWhyHeadoutBlock }) => {
	if (!showWhyHeadoutBlock) {
		return null;
	}
	const getWhyBlock = (svg, title, description) => (
		<WhyBlock>
			<WhyHeadoutSvg svgSymbol={svg} className='block-svg' />
			<BlockTitle>{title}</BlockTitle>
			<BlockDescription>{description}</BlockDescription>
		</WhyBlock>
	);
	const trustpilotStarsSvg = (
		<TrustPilotStars>
			<TrustPilotStarsText>{'4.4/5'}</TrustPilotStarsText>
			<TrustpilotStarsSvg className='block-svg' />
		</TrustPilotStars>
	);
	return (
		<StripContainer>
			<Title>{strings.GWHS_TITLE_MOBILE}</Title>
			<Content>
				{getWhyBlock(
					'medal',
					strings.GWHS_ITEMS_MOBILE[0].title,
					strings.GWHS_ITEMS_MOBILE[0].description,
				)}
				{getWhyBlock(
					'trustpilot-logo',
					trustpilotStarsSvg,
					strings.GWHS_ITEMS_MOBILE[1].description,
				)}
				{getWhyBlock(
					'apple-logo',
					strings.GWHS_ITEMS_MOBILE[2].title,
					strings.GWHS_ITEMS_MOBILE[2].description,
				)}
			</Content>
		</StripContainer>
	);
};

WhyHeadoutStrip.propTypes = {
	showWhyHeadoutBlock: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showWhyHeadoutBlock: getDomainConfig(state, ['showWhyHeadoutBlock']),
});

export default connect(mapStateToProps, null)(WhyHeadoutStrip);
