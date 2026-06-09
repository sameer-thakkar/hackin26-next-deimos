import { type FC, useCallback, useEffect, useState } from 'react';

// eslint-disable-next-line no-restricted-imports
import { Checkbox, Link, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getUser } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setSaveCardCheckboxState } from 'Actions/booking';
import {
	isSaveCardFlowEnabled,
	openLoginModal,
	shouldHideEmailLogin,
} from 'Actions/user';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import { CheckboxSectionAnimation } from './animationContainer';
import { SaveCardDetailsModal } from './saveCardDetailsModal';

interface SaveCardCheckboxProps {
	isChecked: boolean;
	isMobile?: boolean;
	isCardNumberValid?: boolean;
}

const labelTextStyles = css({
	textStyle: 'ui.label.regular.heavy',
	userSelect: 'none',

	'@media (max-width: 768px)': {
		fontSize: 'font.size.12',
		lineHeight: 'lh.20',
		marginTop: '-2px',
	},
});

const linkStyles = css({
	textStyle: 'ui.label.regular',
	display: 'inline',
});

const checkboxContainerStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.12',

	'@media (max-width: 768px)': {
		alignItems: 'flex-start',
		gap: 'space.8',
	},
});

export const SaveCardCheckbox: FC<SaveCardCheckboxProps> = ({
	isChecked,
	isMobile = false,
	isCardNumberValid = false,
}) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();

	const [openSaveCardInfo, setOpenSaveCardInfo] = useState(false);
	const [pendingLoginCheck, setPendingLoginCheck] = useState(false);

	const user = useAppSelector(state => getUser(state));

	const onSaveCardStateChange = useCallback(
		(shouldSave: boolean) => {
			dispatch(setSaveCardCheckboxState(shouldSave));
		},
		[dispatch],
	);

	const openLoginModalForAuth = () => {
		dispatch(shouldHideEmailLogin(true));
		dispatch(isSaveCardFlowEnabled(true));
		dispatch(openLoginModal());
	};

	const handleOpenSaveCardInfo = useCallback(() => {
		setOpenSaveCardInfo(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Save Card Know More',
		});
	}, []);

	useEffect(() => {
		if (pendingLoginCheck) {
			if (user) {
				onSaveCardStateChange(true);
				setPendingLoginCheck(false);
			}
		}
	}, [user, pendingLoginCheck, onSaveCardStateChange]);

	useEffect(() => {
		return () => {
			onSaveCardStateChange(false);
		};
	}, [onSaveCardStateChange]);

	const handleSaveCardChange = () => {
		if (!user) {
			setPendingLoginCheck(true); // Set pending flag before opening login modal
			openLoginModalForAuth();
			onSaveCardStateChange(false); // Ensure checkbox is unchecked while waiting for login
		} else {
			onSaveCardStateChange(!isChecked);
		}
		trackEvent({
			eventName: ANALYTICS_EVENTS.SAVED_CARD.SAVE_CARD_CHECKBOX_CLICKED,
			[ANALYTICS_PROPERTIES.ACTION]: isChecked
				? 'Unselected'
				: 'Selected',
		});
	};

	return (
		<>
			<CheckboxSectionAnimation
				isCardNumberValid={isCardNumberValid}
				styles={checkboxContainerStyles}
			>
				<Checkbox
					id={'save-card-checkbox'}
					size={isMobile ? 'small' : 'large'}
					variant='unstyled'
					hasCheckAnimation={false}
					defaultChecked={isChecked ? 'yes' : 'no'}
					onCheckedChange={handleSaveCardChange}
				/>
				<Text color={colors.GREY['22']} className={labelTextStyles}>
					{intl.t('SAVED_CARDS.CHECKBOX.LABEL')}{' '}
					<Link
						as='button'
						onClick={handleOpenSaveCardInfo}
						size={isMobile ? 'small' : 'regular'}
						text={intl.t('SAVED_CARDS.CHECKBOX.KNOW_MORE')}
						linkType='oceanblue'
						className={linkStyles}
					/>
				</Text>
			</CheckboxSectionAnimation>
			<SaveCardDetailsModal
				showSaveCardInfo={openSaveCardInfo}
				isMobile={isMobile}
				closeModal={() => setOpenSaveCardInfo(false)}
			/>
		</>
	);
};
