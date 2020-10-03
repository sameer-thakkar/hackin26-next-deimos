import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import {
	AppleLogoSvg,
	MedalSvg,
	TrustpilotLogoSvg,
	TrustpilotStarsSvg,
} from 'Assets/svg/trust';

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
		<div className='why-block'>
			<WhyHeadoutSvg svgSymbol={svg} className='block-svg' />
			<span className='block-title'>{title}</span>
			<span className='block-description'>{description}</span>
		</div>
	);
	const trustpilotStarsSvg = (
		<div className='trustpilot-stars'>
			<span className='trustpilot-stars-text'>{'4.4/5'}</span>
			<TrustpilotStarsSvg className='block-svg' />
		</div>
	);
	return (
		<div className='why-headout-strip-container'>
			<span className='title'>{strings.GWHS_TITLE_MOBILE}</span>
			<div className='content'>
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
			</div>
		</div>
	);
};

WhyHeadoutStrip.propTypes = {
	showWhyHeadoutBlock: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showWhyHeadoutBlock: getDomainConfig(state, ['showWhyHeadoutBlock']),
});

export default connect(mapStateToProps, null)(WhyHeadoutStrip);
