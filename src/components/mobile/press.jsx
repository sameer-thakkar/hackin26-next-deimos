import React from 'react';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Constant */
import { strings } from 'Constants/strings';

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
