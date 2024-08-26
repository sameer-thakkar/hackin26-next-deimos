import { memo } from 'react';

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
					<div className='selector-heading'>{selectorHeading}</div>
					<div className='selector-data'>{fieldValue}</div>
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
