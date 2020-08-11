import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import CrossSvg from 'Static/svg/product-card.svg';
import EmbedSvg from './embedSVG';
import { strings } from 'Constants/strings';
import { EMERGENCY_PAGE_LINKS } from 'Constants/constants';
import Conditional from './conditional';

class EmergencyBanner extends React.Component {
	state = {
		showBanner: true,
	};

	hideEmergencyBanner = () => {
		this.setState({
			showBanner: false,
		});
	};

	render() {
		const { isGlobalHomePage, isCitiesPage, router } = this.props;
		const paramLang = router.query.lang || 'en';
		const emergencyBannerLink = EMERGENCY_PAGE_LINKS[paramLang];
		const isEmergencyBannerDisplayed =
			(isGlobalHomePage || isCitiesPage) &&
			emergencyBannerLink &&
			this.state.showBanner;

		return (
			<Conditional if={isEmergencyBannerDisplayed}>
				<div className='emergency-banner-container'>
					<div className='emergency-banner-content'>
						<div className='heading'>
							{strings.EMERGENCY_BANNER.MAIN_HEADING}
						</div>
						<div className='sub-heading'>
							{strings.EMERGENCY_BANNER.SUB_HEADING}
						</div>
						<div className='read-more-section'>
							<a
								className='read-more-text'
								target='_blank'
								rel='noopener noreferrer'
								href={emergencyBannerLink}
							>
								{strings.EMERGENCY_BANNER.READ_MORE}
							</a>
						</div>
						<div
							className='modal-close'
							onClick={this.hideEmergencyBanner}
						>
							<EmbedSvg
								className='close-icon'
								path={CrossSvg}
								symbolID='close'
							/>
						</div>
					</div>
				</div>
			</Conditional>
		);
	}
}

EmergencyBanner.propTypes = {
	currencyCityCode: PropTypes.string,
	isGlobalHomePage: PropTypes.bool,
	isCitiesPage: PropTypes.bool,
	params: PropTypes.object.isRequired,
};

export default withRouter(EmergencyBanner);
