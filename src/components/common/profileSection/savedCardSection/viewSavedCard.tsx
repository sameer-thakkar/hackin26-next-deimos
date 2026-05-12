import { useState } from 'react';

import { Icon, Text } from '@headout/eevee';
import ChevronDownSvg from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import { css, cva } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import { SavedCardCount } from './SavedCardCount';
import { SavedCardsContainer } from './savedCardsContainer';

const styles = {
	container: css({
		display: 'flex',
		flexDirection: 'column',
	}),
	header: css({
		display: 'flex',
		justifyContent: 'space-between',
		cursor: 'pointer',
		_hover: {
			color: `${colors.PURPS} !important`,
		},
	}),
	headerText: css({
		textStyle: 'ui.label.regular',
	}),
	ctaContainer: css({
		display: 'flex',
		gap: 'space.8',
	}),
};

const savedCardContainerRecipe = cva({
	base: {
		transformOrigin: 'top',
		transition: 'all 300ms ease-out',
	},
	variants: {
		isOpen: {
			true: {
				opacity: 1,
				transform: 'translateY(0)',
				height: 'auto',
				overflow: 'visible',
				marginTop: '0.75rem',
			},
			false: {
				opacity: 0,
				transform: 'translateY(-8px)',
				height: '0',
				overflow: 'hidden',
				marginTop: '0',
			},
		},
	},
	defaultVariants: {
		isOpen: false,
	},
});

export const ViewSavedCard = () => {
	const intl = useIntlAdapter();
	const [openDropdown, setOpenDropdown] = useState(false);

	const toggleDropdown = () => {
		setOpenDropdown(!openDropdown);

		trackEvent({
			eventName: 'Account Page Option Clicked',
			[ANALYTICS_PROPERTIES.SECTION_NAVIGATION_OPTION_TYPE]:
				'Saved Cards',
		});
	};

	return (
		<div className={styles.container}>
			<button
				className={styles.header}
				onClick={toggleDropdown}
				aria-expanded={openDropdown}
				type='button'
			>
				<Text className={styles.headerText}>
					{intl.t('SAVED_CARDS.TITLE')}
				</Text>
				<div className={styles.ctaContainer}>
					<SavedCardCount />
					<Icon
						width={16}
						height={16}
						ariaLabel={openDropdown ? 'Close' : 'Open'}
						svg={ChevronDownSvg}
						style={{
							transform: openDropdown
								? 'rotate(180deg)'
								: 'revert',
							transition: 'all 300ms ease-in-out',
						}}
					/>
				</div>
			</button>
			<div className={savedCardContainerRecipe({ isOpen: openDropdown })}>
				<SavedCardsContainer />
			</div>
		</div>
	);
};
