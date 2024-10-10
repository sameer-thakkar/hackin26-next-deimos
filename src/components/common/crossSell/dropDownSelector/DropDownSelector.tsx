import { memo } from 'react';

import LP from 'Components/common/localizedTags/localizedParagraph';

import { Chevron } from 'Assets/commonSvgs';

import { DropdownSelectorWrapper } from './styles';

interface IDropdownSelector {
	selectorHeading: string;
	fieldValue: string | null;
	onDropdownClick?: () => void;
}

const CHEVRON_DOWN_ICON_DIMENSIONS = '16';
const DropdownSelector: React.FC<IDropdownSelector> = memo(
	(props: IDropdownSelector) => {
		const { selectorHeading, fieldValue, onDropdownClick } = props;

		return (
			<DropdownSelectorWrapper onClick={onDropdownClick}>
				<div className='left-section'>
					<LP className='selector-heading'>{selectorHeading}</LP>
					<LP className='selector-data'>{fieldValue}</LP>
				</div>
				<div className='right-section'>
					<div className='chevron-icon-container'>
						<Chevron
							height={CHEVRON_DOWN_ICON_DIMENSIONS}
							width={CHEVRON_DOWN_ICON_DIMENSIONS}
						/>
					</div>
				</div>
			</DropdownSelectorWrapper>
		);
	},
);

DropdownSelector.displayName = 'DropdownSelector';

export { DropdownSelector };
