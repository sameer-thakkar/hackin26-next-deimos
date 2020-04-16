import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import EmbedSvg from 'Components/core/common/embedSVG';
import SafetyIcon from 'Static/svg/product-card';
import DateUtils from 'Utils/dateUtils';

const CancellationUptoBanner = ({ selectedVariantCancellationPolicy }) => {
	if (!selectedVariantCancellationPolicy) return null;
	const { cancellableUpTo, cancellable } = selectedVariantCancellationPolicy;
	if (!cancellable) return null;
	const durationInHours =
		cancellableUpTo !== null
			? DateUtils.getDurationInHours(cancellableUpTo)
			: undefined;
	return (
		<div className='cancellation-upto-banner-container'>
			<div className='safety-icon-container'>
				<EmbedSvg
					className='safety-icon'
					path={SafetyIcon}
					symbolID='safety-icon'
				/>
			</div>
			<div className='content'>
				{durationInHours === 0
					? strings.FREE_CANCELLATION_BANNER.CANCELLATION_ANYTIME
					: strings.formatString(
							strings.FREE_CANCELLATION_BANNER
								.CANCELLATION_BEFORE_X_HOURS,
							durationInHours,
					  )}
			</div>
		</div>
	);
};

CancellationUptoBanner.propTypes = {
	selectedVariantCancellationPolicy: PropTypes.object,
};

export default CancellationUptoBanner;
