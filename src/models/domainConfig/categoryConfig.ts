import { Record } from 'immutable';

class CategoryConfig extends Record(
	{
		restrict: false,
		restrictedCategoryList: [],
	},
	'Category',
) {
	public restrict: boolean;
	public restrictedCategoryList: string[];
}

export default CategoryConfig;
