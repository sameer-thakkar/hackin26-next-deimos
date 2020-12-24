import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { EMERGENCY_PAGE_LINKS } from 'Constants/constants';
import Conditional from './conditional';

import { CloseSvg } from 'Assets/svg/productCard';

class EmergencyBanner extends React.Component {
	hideEmergencyBanner = () => {
		const { onHideEmergencyBanner } = this.props;
		if (onHideEmergencyBanner) onHideEmergencyBanner();
	};

	render() {
		const {
			isGlobalHomePage,
			isCitiesPage,
			router,
			showEmergencyBanner,
		} = this.props;
		const paramLang = router.query.lang || 'en';
		const emergencyBannerLink = EMERGENCY_PAGE_LINKS[paramLang];
		const isEmergencyBannerDisplayed =
			(isGlobalHomePage || isCitiesPage) && emergencyBannerLink;
		return (
			<Conditional if={isEmergencyBannerDisplayed && showEmergencyBanner}>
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
							<CloseSvg className='close-icon' />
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
	onHideEmergencyBanner: PropTypes.func,
};

export default withRouter(EmergencyBanner);
