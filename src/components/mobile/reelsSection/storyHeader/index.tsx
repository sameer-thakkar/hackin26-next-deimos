import type { MouseEvent } from 'react';

import { Icon } from '@headout/eevee';
import Cross from '@headout/onix/web/ui/cross/Cross';

import { storyHeaderStyles } from './styles';

const StoryHeader = ({ closeReelPopup }: { closeReelPopup: () => void }) => {
	const styles = storyHeaderStyles();

	const handleCtaClick = (e: MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		e.stopPropagation();
		closeReelPopup();
	};

	return (
		<div className={styles.headerContainer}>
			<button className={styles.backButton} onClick={handleCtaClick}>
				<Icon
					color='white'
					svg={Cross}
					height={20}
					width={20}
					strokeWidth={1.5}
				/>
			</button>
		</div>
	);
};

export default StoryHeader;
