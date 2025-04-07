import { Text } from '@headout/eevee';

import { emojiElementStyles } from './styles';
import type { TEmojiElementProps } from './types';

const EmojiElement = ({ emoji, isVisible }: TEmojiElementProps) => {
	const styles = emojiElementStyles({
		isVisible,
	});

	return (
		<Text as='span' className={styles.emoji}>
			{emoji}
		</Text>
	);
};

export default EmojiElement;
