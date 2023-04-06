import React from 'react';

import { strings } from 'Constants/strings';

/* Comps */
import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    rating?: number;
    count?: number;
    totalCount?: number;
};
// import {RATING_LEVEL} from 'Constants/constants';

export default class RatingBar extends React.Component<Props> {
	state = {};
	getBaseLength = () => `${100}%`;
	getFillLength = () => {
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		let length = (100 * this.props.count) / this.props.totalCount;
		if (length <= 4 && length !== 0) {
			length = 4;
		}
		return `${length}%`;
	};
	render() {
		return (
			<div className='rating-bar' key={this.props.rating}>
				<div className='rating-label'>
{/* @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type. */}
					<LSpan>{strings.RATING_LEVEL[this.props.rating]}</LSpan>
				</div>
				<div className='rating-rod-wrapper'>
					<div className='rating-rod-base'>
						<div
							className='rating-rod-fill'
							style={{ width: this.getFillLength() }}
						/>
					</div>
				</div>
				<div className='rating-count'>
					<span>{this.props.count}</span>
				</div>
			</div>
		);
	}
}
