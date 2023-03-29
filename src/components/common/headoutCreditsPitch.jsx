import React from 'react';
import PropTypes from 'prop-types';

import { Image } from '@headout/aer';

import { getImgixUrl } from 'Utils/imageUtils';

import LP from './localizedTags/localizedParagraph';
import LSpan from './localizedTags/localizedSpan';

const HeadoutCreditsPitch = ({ gifUrl, infoHeading, infoSubText }) => (
	<div className='information-pitch-container'>
		<Image
			src={getImgixUrl({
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
