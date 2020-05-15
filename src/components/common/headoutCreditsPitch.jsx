/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

/* Utilities */
import ImageUtils from 'Utils/imageUtils';

const HeadoutCreditsPitch = ({ gifUrl, infoHeading, infoSubText }) => (
	<div className='information-pitch-container'>
		<Image
			src={ImageUtils.getImgixUrl({
				url: gifUrl,
			})}
		/>
		<LSpan className='info-heading'>{infoHeading}</LSpan>
		<LP className='info-subtext'>{infoSubText}</LP>
	</div>
);

HeadoutCreditsPitch.propTypes = {
	gifUrl: PropTypes.string,
	infoHeading: PropTypes.string,
	infoSubText: PropTypes.string,
};

export default HeadoutCreditsPitch;
