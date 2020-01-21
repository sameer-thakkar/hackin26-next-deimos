import React from 'react';
import SplitDescription from './splitDescription';
import LSpan from '../../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ThreeSplitDescription extends React.PureComponent {
	constructor(props, context) {
		super(props, context);
		this.aboutUsSvg = require('../../../../static/svg/about-us.svg');
	}

	render() {
		/* eslint-disable max-len */
		return (
			<div className='three-split-description-wrapper'>
				<h3 className='split-description-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</h3>
				<div className='three-split-component-wrapper'>
					<SplitDescription
						symbolID='split-1'
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						symbolID='split-2'
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						symbolID='split-3'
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
