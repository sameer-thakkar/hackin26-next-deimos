import { Icon, type TIconProps } from '@headout/eevee';

import { CategorySubCategoryIconContainer } from './style';

type Props = {
	isActive: boolean;
	isCategory?: boolean;
	svg: TIconProps['svg'];
	name: string;
	className?: string;
	isStarred?: boolean;
};

const CategorySubCategoryIcon = ({
	isActive,
	isCategory = false,
	svg,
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
			<Icon svg={svg} ariaLabel={name} width={20} height={20} />
		</CategorySubCategoryIconContainer>
	);
};

export default CategorySubCategoryIcon;
