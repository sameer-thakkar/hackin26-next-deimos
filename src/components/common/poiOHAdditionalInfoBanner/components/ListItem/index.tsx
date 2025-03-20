import { memo } from 'react';

import { Text } from '@headout/eevee';

import { listItemStyles } from './styles';

const ListItem = ({ text }: { text: string }) => {
	return (
		<li className={listItemStyles}>
			<Text textStyle='Semantics/Para/Small' color='semantic.text.grey.2'>
				{text}
			</Text>
		</li>
	);
};

export default memo(ListItem);
