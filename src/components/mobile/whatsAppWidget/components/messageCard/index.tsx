import { useRef } from 'react';
import Image from 'next/image';

import { Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import useOnScreen from 'Hooks/useOnScreen';

import EmojiReveal from '../emojiReveal';

import { messageCardStyles } from './style';
import type { TMessageCardProps } from './types';

const MessageCard = ({
	userName,
	userNameColor,
	profileUrl,
	message,
	emojis,
}: TMessageCardProps) => {
	const messageCardRef = useRef(null);

	const isIntersecting = useOnScreen({
		ref: messageCardRef,
		options: {
			threshold: 1,
		},
	});

	const styles = messageCardStyles();

	return (
		<div ref={messageCardRef} className={styles.wrapper}>
			<div className={styles.profileWrapper}>
				<Image
					src={profileUrl}
					alt={userName}
					className={styles.profileImg}
					width={20}
					height={20}
				/>
				<Text
					textStyle={'Semantics/UI Label/Regular (Heavy)'}
					as='span'
					color={userNameColor}
				>
					{userName}
				</Text>
			</div>
			<Text
				as='p'
				className={styles.messageContent}
				dangerouslySetInnerHTML={{ __html: message }}
				textStyle={'Semantics/Para/Small'}
			/>

			<Conditional if={isIntersecting}>
				<EmojiReveal delay={1000} emojis={emojis} />
			</Conditional>
		</div>
	);
};

export default MessageCard;
