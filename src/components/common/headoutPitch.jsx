import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import { strings } from 'Constants/strings';
import EmbedSvg from 'Components/common/embedSVG';
import ProductPageSvg from 'Static/svg/product-page.svg';
import { getDomainConfig } from 'Utils/stateUtils';

const HeadoutPitch = ({ showHeadoutPitch }) => (
	<Conditional if={showHeadoutPitch}>
		<div className='headout-pitch-wrapper'>
			<div className='pitch-header'>
				<EmbedSvg
					className='logo'
					path={ProductPageSvg}
					symbolID='logo'
				/>
				<div className='pitch-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</div>
			</div>
			<div className='pitch-content-wrapper'>
				<div className='pitch-row-wrapper'>
					<EmbedSvg
						className='green-tick'
						path={ProductPageSvg}
						symbolID='green-tick'
					/>
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_1}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<EmbedSvg
						className='green-tick'
						path={ProductPageSvg}
						symbolID='green-tick'
					/>
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_2}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<EmbedSvg
						className='green-tick'
						path={ProductPageSvg}
						symbolID='green-tick'
					/>
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_3}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<EmbedSvg
						className='green-tick'
						path={ProductPageSvg}
						symbolID='green-tick'
					/>
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PICTH_4}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<EmbedSvg
						className='green-tick'
						path={ProductPageSvg}
						symbolID='green-tick'
					/>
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
	host: PropTypes.string.isRequired,
	showHeadoutPitch: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showHeadoutPitch: getDomainConfig(state, ['showHeadoutPitch']),
});

export default withRouter(connect(mapStateToProps, null)(HeadoutPitch));
