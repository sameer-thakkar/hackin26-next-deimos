import React from 'react';
import styled from 'styled-components';

import { Split1Svg, Split2Svg, Split3Svg } from 'Assets/svg/aboutUs';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

import SplitDescription from './splitDescription';

const ThreeSplitDescriptionWrapper = styled.div`
	.split-description-title {
		font-weight: 600;
		font-size: 3.6em !important;
		margin: 70px 0 30px;
	}

	.three-split-component-wrapper {
		.split-component-wrapper {
			display: inline-block;
			max-width: 360px;
			padding: 0 40px;

			svg {
				max-width: 100%;
				padding: 0 30px;
			}

			.split-component-title {
				font-size: 3em !important;
				font-weight: 499;
				margin: 30px 0;
			}

			.split-component-content {
				font-size: 1.8em;
				color: gray;
			}
		}
	}
`;

class ThreeSplitDescription extends React.PureComponent {
	constructor(props: any, context: any) {
		super(props, context);
	}

	render() {
		return (
			<ThreeSplitDescriptionWrapper className='three-split-description-wrapper'>
				<h3 className='split-description-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</h3>
				<div className='three-split-component-wrapper'>
					<SplitDescription
						// @ts-expect-error TS(2322): Type '{ icon: (props: any) => Element; width: stri... Remove this comment to see the full error message
						icon={Split1Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						// @ts-expect-error TS(2322): Type '{ icon: (props: any) => Element; width: stri... Remove this comment to see the full error message
						icon={Split2Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
					<SplitDescription
						// @ts-expect-error TS(2322): Type '{ icon: (props: any) => Element; width: stri... Remove this comment to see the full error message
						icon={Split3Svg}
						width='33'
						title="There's fast, and then there's us"
						content="At Headout. we're dead set on doing tomorrow, today. We believe in moving fast, breaking things and backing it all up with meaningful data."
					/>
				</div>
			</ThreeSplitDescriptionWrapper>
		);
	}
}

export default ThreeSplitDescription;
