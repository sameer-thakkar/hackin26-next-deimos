import type { ParsedQuery } from 'query-string';

import { replacePageQuery } from 'Utils/urlUtils';

import type { TMultiSelectionFilterOptionItem } from './interface';

export const updateOptionInUrlParams = (
	option: TMultiSelectionFilterOptionItem,
	isSelected: boolean,
	urlConfigKey: string,
	query: ParsedQuery<string>,
) => {
	const { id } = option;
	let selectedUrlOptions = query?.[urlConfigKey!] ?? [];

	if (!Array.isArray(selectedUrlOptions)) {
		selectedUrlOptions = decodeURIComponent(selectedUrlOptions).split(', ');
	}

	const selectedUrlOptionsSet = new Set(selectedUrlOptions);

	if (isSelected) selectedUrlOptionsSet.add(id.toString());
	else selectedUrlOptionsSet.delete(id.toString());

	selectedUrlOptions = Array.from(selectedUrlOptionsSet);

	const queryParams = {
		...query,
		[urlConfigKey!]: encodeURIComponent(selectedUrlOptions.join(', ')),
	};

	if (!selectedUrlOptions.length) {
		delete queryParams[urlConfigKey!];
	}

	replacePageQuery(queryParams, false, {});
};
