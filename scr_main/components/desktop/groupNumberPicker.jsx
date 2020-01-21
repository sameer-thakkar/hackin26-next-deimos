import React from 'react';
import GroupNumberPickerBase from '../common/groupNumberPicker';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

export default class GroupNumberPicker extends GroupNumberPickerBase {
	render() {
		const currentSelection = this.getCurrentSelection();
		return (
			<div className='group-number-picker-wrapper'>
				<div className='selection-wrapper'>
					<div className='selection-left'>
						<div className='person-type'>
							<LSpan>{strings.CPGNP_GROUP_SIZE}</LSpan>
						</div>
					</div>
					<div className='selection-right'>
						{this.getSelectionOptions()}
						<EmbedSvg
							path={this.productPageSvg}
							symbolID='downArrow'
						/>
					</div>
				</div>
				<div className='price-wrapper'>
					<div className='price'>
						<span>{currentSelection.price}</span>
					</div>
					{currentSelection.cutPrice ? (
						<div className='cut-price'>
							<span>{currentSelection.cutPrice}</span>
						</div>
					) : null}
				</div>
			</div>
		);
	}
}
