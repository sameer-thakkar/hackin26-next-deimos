import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

const HeadoutPromise = ({ host }) => {
	const checkoutPageSvg = require('../../../static/svg/checkout.svg');
	const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
	if (isNonHeadoutWhitelabelHost) {
		return null;
	}
	return (
		<div className='headout-promise-wrapper'>
			<div className='headout-promise-svg'>
				<EmbedSvg path={checkoutPageSvg} symbolID='hundred-percent' />
			</div>
			<div className='headout-promise-container'>
				<div className='headout-promise-header'>
					<LSpan className='fs-16'>
						{strings.PMP_HEADOUT_PROMISE.title}
					</LSpan>
				</div>
				<div className='headout-promise-text'>
					<LSpan className='fs-13'>
						{strings.PMP_HEADOUT_PROMISE.description}
					</LSpan>
				</div>
			</div>
		</div>
	);
};

HeadoutPromise.propTypes = {
	host: PropTypes.string.isRequired,
};

export default HeadoutPromise;
