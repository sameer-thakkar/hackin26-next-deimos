import { useEffect, useState } from 'react';

import EmojiElement from '../emojiElement';

import { emojiRevealStyles } from './style';

const EmojiReveal = ({ delay = 1000, emojis }: any) => {
	const [lastVisibleEmojiIndex, setLastVisibleEmojiIndex] = useState(-1);

	useEffect(() => {
		const intervalId = setInterval(() => {
			setLastVisibleEmojiIndex(prev => {
				const newIndex = prev + 1;
				if (newIndex >= emojis.length) {
					clearInterval(intervalId);
					return prev;
				}
				return newIndex;
			});
		}, delay);

		return () => clearInterval(intervalId);
	}, [emojis.length, delay]);

	const styles = emojiRevealStyles();

	if (lastVisibleEmojiIndex === -1) return null;

	return (
		<div className={styles.wrapper}>
			{emojis.map((emoji: string, index: number) => (
				<EmojiElement
					key={index}
					emoji={emoji}
					isVisible={lastVisibleEmojiIndex >= index}
				/>
			))}
		</div>
	);
};

export default EmojiReveal;
