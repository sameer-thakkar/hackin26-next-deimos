
import React from 'react';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { Image } from '@headout/aer';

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
