import React from 'react';
import { strings } from 'Constants/strings';
import GroupNumberPickerBase from 'Components/common/groupNumberPicker';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class GroupNumberPicker extends GroupNumberPickerBase {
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
					<div className='total-price-wrapper'>
						<div className='total-price'>
							<span>{currentSelection.price}</span>
						</div>
						{currentSelection.cutPrice ? (
							<div className='cutprice-text'>
								<span>
									<strike>{currentSelection.cutPrice}</strike>
								</span>
							</div>
						) : null}
					</div>
				</div>
			</div>
		);
	}
}

export default GroupNumberPicker;
