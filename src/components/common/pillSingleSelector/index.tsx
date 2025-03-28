import { Filters, Icon } from '@headout/eevee';
import CrossSvg from '@headout/onix/web/ui/cross/Cross';
import { getEntityIcon } from '@headout/onix/web/utils/index';

import Conditional from 'Components/common/conditional';

import type { TProps } from './types';

const PillSingleSelector = ({
	text,
	icon,
	isSelected = false,
	onSelect,
	onDeselect,
	id,
}: TProps) => {
	const categoryIcon = getEntityIcon({
		entityId: id,
		isCategory: false,
	});

	return (
		<Filters
			variant='chip selector'
			text={text}
			state={isSelected ? 'applied' : 'default'}
			size='small'
			onClick={isSelected ? onDeselect : onSelect}
			leadingIcon={
				<Conditional if={icon?.url}>
					<Icon
						svg={categoryIcon}
						name={id}
						aria-label={`${text} icon`}
						width={16}
						height={16}
					/>
				</Conditional>
			}
			trailingIcon={
				!!isSelected && (
					<Icon
						svg={CrossSvg}
						name='cross'
						aria-label={`${text} cross icon`}
					/>
				)
			}
		/>
	);
};

export default PillSingleSelector;
