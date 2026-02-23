import { Filters, Icon } from '@headout/eevee';
import { getIconName } from '@headout/onix/web/utils/index';

import type { TProps } from './types';

const PillSingleSelector = ({
	text,
	icon,
	isSelected = false,
	onSelect,
	onDeselect,
	id,
}: TProps) => {
	const categoryIconName = getIconName({
		subcategoryId: id,
	});

	return (
		<Filters
			variant='chip selector'
			text={text}
			state={isSelected ? 'applied' : 'default'}
			size='small'
			onClick={isSelected ? onDeselect : onSelect}
			leadingIcon={
				icon?.url ? (
					<Icon
						iconName={categoryIconName}
						ariaLabel={`${text} icon`}
						width={16}
						height={16}
					/>
				) : null
			}
			trailingIcon={
				!!isSelected && (
					<Icon iconName='Cross' ariaLabel={`${text} cross icon`} />
				)
			}
		/>
	);
};

export default PillSingleSelector;
