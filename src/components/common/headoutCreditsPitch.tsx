import React from 'react';

import Image from '@headout/aer/src/atoms/Image';

import { getImgixUrl } from 'Utils/imageUtils';

import LP from './localizedTags/localizedParagraph';
import LSpan from './localizedTags/localizedSpan';

type Props = {
	gifUrl?: string;
	infoHeading?: string;
	infoSubText?: string;
};

const HeadoutCreditsPitch = ({ gifUrl, infoHeading, infoSubText }: Props) => (
	<div className='information-pitch-container'>
		<Image
			src={getImgixUrl({
				url: gifUrl || '',
			})}
		/>
		<LSpan className='info-heading'>{infoHeading}</LSpan>
		<LP className='info-subtext'>{infoSubText}</LP>
	</div>
);

export default HeadoutCreditsPitch;
