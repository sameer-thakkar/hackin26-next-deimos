/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

/* Utilities */
import ImageUtils from 'Utils/imageUtils';

const DiscountedFuturesPitch = ({
	gifURL,
	infoHeading,
	infoSubText,
	pitchColor,
}) => (
	<div
		className='discounted-futures-pitch-container'
		style={{ backgroundColor: pitchColor }}
	>
		<div className='image-container'>
			<Image
				src={ImageUtils.getImgixUrl({
					url: gifURL,
				})}
			/>
		</div>
		<LSpan className='heading'>{infoHeading}</LSpan>
		<LP className='subtext'>{infoSubText}</LP>
	</div>
);

DiscountedFuturesPitch.propTypes = {
	gifUrl: PropTypes.string,
	infoHeading: PropTypes.string,
	infoSubText: PropTypes.string,
	pitchColor: PropTypes.string,
};

export default DiscountedFuturesPitch;
