import React from 'react';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { strings } from 'Constants/strings';

import { AudioGuideHeader } from './style';

const VoxHeader = () => {
	return (
		<AudioGuideHeader>
			<LH2>{strings.HOW_TO_ACCESS_AUDIO_GUIDE}</LH2>
			<LP className='subheading'>
				{strings.WE_HAVE_LISTED_DOWN_STEP_BY_STEP}
			</LP>
		</AudioGuideHeader>
	);
};

export default VoxHeader;
