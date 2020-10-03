import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';

import { LogoSvg, GreenTickSvg } from 'Assets/svg/productPage';

const HeadoutPitch = ({ showHeadoutPitch }) => (
	<Conditional if={showHeadoutPitch}>
		<div className='headout-pitch-wrapper'>
			<div className='pitch-header'>
				<LogoSvg className='logo' />
				<div className='pitch-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</div>
			</div>
			<div className='pitch-content-wrapper'>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_1}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_2}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_3}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_4}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.CMN_LIVE_CHAT}
							</LSpan>
						</div>
					</div>
				</div>
			</div>
		</div>
	</Conditional>
);

HeadoutPitch.propTypes = {
	showHeadoutPitch: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showHeadoutPitch: getDomainConfig(state, ['showHeadoutPitch']),
});

export default withRouter(connect(mapStateToProps, null)(HeadoutPitch));
