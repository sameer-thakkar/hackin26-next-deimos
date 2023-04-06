import React from 'react';

/* Constant */
import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

const Press = () => (
	<div className='press-wrapper'>
		<div className='press-item'>
			<div className='press-quote'>
				<LSpan>{strings.CPPT_ENTRIES[0].description}</LSpan>
			</div>
			<div className='press-org'>
				<LSpan>{strings.CPPT_ENTRIES[0].title}</LSpan>
			</div>
		</div>
		<div className='press-item'>
			<div className='press-quote'>
				<LSpan>{strings.CPPT_ENTRIES[1].description}</LSpan>
			</div>
			<div className='press-org'>
				<LSpan>{strings.CPPT_ENTRIES[1].title}</LSpan>
			</div>
		</div>
		<div className='press-item'>
			<div className='press-quote'>
				<LSpan>{strings.CPPT_ENTRIES[2].description}</LSpan>
			</div>
			<div className='press-org'>
				<LSpan>{strings.CPPT_ENTRIES[2].title}</LSpan>
			</div>
		</div>
	</div>
);

export default Press;
