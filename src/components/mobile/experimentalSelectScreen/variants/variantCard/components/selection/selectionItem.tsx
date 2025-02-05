import Conditional from 'Components/common/conditional';

import { FieldCheveron } from 'Assets/svg/cheveron';

import { strings } from 'Constants/strings';

import { Selection, SelectionText } from '../../styles';

import type { SelectionItemProps } from './types';

export const SelectionItem: React.FC<SelectionItemProps> = ({
	text,
	title,
	disabled,
	onClick,
	isNextTab,
	showItem,
	isNotClickable = false,
}) => {
	return (
		<Selection
			$isNotClickable={isNotClickable}
			onClick={onClick}
			$disabled={disabled}
			$isNextTab={isNextTab}
			$showItem={showItem}
			$isPaxSelection={title
				.toLowerCase()
				.includes(strings.NEW_SELECT_PAGE.GUEST)}
		>
			<SelectionText>
				<div className='fieldTitle'>{title}</div>
				<div className='fieldValue'>{text}</div>
			</SelectionText>

			<Conditional if={!disabled}>
				<FieldCheveron />
			</Conditional>
		</Selection>
	);
};
