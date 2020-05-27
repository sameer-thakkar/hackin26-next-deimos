import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';
import { strings } from 'Constants/strings';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

const HeadoutPitch = ({ host }) => (
	<Conditional if={!isNonHeadoutWhitelabel({ host })}>
		<div className='headout-pitch-wrapper'>
			<div className='pitch-header'>
				<div className='pitch-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</div>
			</div>
			<div className='pitch-content-wrapper'>
				<div className='pitch-row-wrapper'>
					{HeadoutPitch.checkSvg()}
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_1}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					{HeadoutPitch.checkSvg()}
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_2}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					{HeadoutPitch.checkSvg()}
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_3}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					{HeadoutPitch.checkSvg()}
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_4}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					{HeadoutPitch.checkSvg()}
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

HeadoutPitch.checkSvg = () => (
	<svg version='1.1' viewBox='0 0 26 26'>
		<path
			d='m.3,14c-0.2-0.2-0.3-0.5-0.3-0.7s0.1-0.5 0.3-0.7l1.4-1.4c0.4-0.4 1-0.4 1.4,0l.1,.1 5.5,5.9c0.2,0.2 0.5,0.2 0.7,0l13.4-13.9h0.1v-8.88178e-16c0.4-0.4 1-0.4 1.4,0l1.4,1.4c0.4,0.4 0.4,1 0,1.4l0,0-16,16.6c-0.2,0.2-0.4,0.3-0.7,0.3-0.3,0-0.5-0.1-0.7-0.3l-7.8-8.4-.2-.3z'
			fill='#32c75e'
		/>
	</svg>
);

HeadoutPitch.propTypes = {
	host: PropTypes.string.isRequired,
};

export default HeadoutPitch;
