import React from 'react';

import Conditional from 'Components/common/conditional';

import { ChevronDownSvg } from 'Assets/svg/productPage';

import { CardSelectionSection } from './styles';

export type TSelectionIndentifier =
	| 'date-selection'
	| 'time-selection'
	| 'pax-selection';

export interface ISelectionSection {
	icon: React.ReactNode;
	identifier: TSelectionIndentifier;
	isSelectionEnabled: boolean;
	isSelectionVisible: boolean;
	onSelectionClick: (event: React.MouseEvent<HTMLDivElement>) => void;
	sectionDisplayText: string;
}

const SelectionSection: React.FC<
	React.PropsWithChildren<ISelectionSection>
> = ({
	icon,
	isSelectionEnabled,
	isSelectionVisible,
	onSelectionClick,
	sectionDisplayText,
}) => (
	<Conditional if={isSelectionVisible}>
		<CardSelectionSection
			$isSelectionDisabled={!isSelectionEnabled}
			onClick={onSelectionClick}
		>
			<div className='drawer-selection'>
				{icon}
				<div className='drawer-text'>{sectionDisplayText}</div>
			</div>
			<div className='drawer-chevron'>
				<ChevronDownSvg />
			</div>
		</CardSelectionSection>
	</Conditional>
);

export default SelectionSection;
