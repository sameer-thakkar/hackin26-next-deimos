import React from 'react';

import { Split1Svg, Split2Svg, Split3Svg } from 'Assets/svg/aboutUs';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

import SplitDescription from './splitDescription';

class ThreeSplitDescription extends React.PureComponent {
	constructor(props, context) {
		super(props, context);
	}

	render() {
		return (
			<div className='three-split-description-wrapper'>
				<h3 className='split-description-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</h3>
				<div className='three-split-component-wrapper'>
					<SplitDescription
						icon={Split1Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						icon={Split2Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						icon={Split3Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
				</div>
			</div>
		);
	}
}

export default ThreeSplitDescription;
