import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';
import { strings } from 'Constants/strings';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import ProductPageSvg from 'Static/svg/product-page.svg';

const HeadoutPitch = ({ host }) => (
	<Conditional if={!isNonHeadoutWhitelabel({ host })}>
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
};

export default HeadoutPitch;
