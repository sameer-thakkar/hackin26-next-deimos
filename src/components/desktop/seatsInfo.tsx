import React from 'react';

import { InfoSvg } from 'Assets/svg/product';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    seats?: string;
};

const SeatsInfo = ({ seats }: Props) => {
	return (
		<div className='seats-info'>
			<div className='seat-details-header sub-header'>
				<LSpan>{strings.VPSM_YOUR_SEATS}</LSpan>
				<div className='tool-tip-info' title={strings.VPSM_ISI}>
					<InfoSvg />
				</div>
			</div>
			<div>
				<span>{seats}</span>
			</div>
		</div>
	);
};

export default SeatsInfo;
