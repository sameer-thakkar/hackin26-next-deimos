import { Icon } from '@headout/eevee';
import type { TOnixIconName } from '@headout/onix/web/utils/types';

import { CategorySubCategoryIconContainer } from './style';

type Props = {
	isActive: boolean;
	isCategory?: boolean;
	iconName: TOnixIconName;
	name: string;
	className?: string;
	isStarred?: boolean;
};

const CategorySubCategoryIcon = ({
	isActive,
	isCategory = false,
	iconName,
	name,
	className = '',
	isStarred = false,
}: Props) => {
	return (
		<CategorySubCategoryIconContainer
			className={className}
			$isActive={isActive}
			$isCategory={isCategory}
			$isStarred={isStarred}
			aria-hidden='true'
		>
			<Icon iconName={iconName} ariaLabel={name} width={20} height={20} />
		</CategorySubCategoryIconContainer>
	);
};

export default CategorySubCategoryIcon;
