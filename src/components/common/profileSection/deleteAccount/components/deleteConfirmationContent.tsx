import { Fragment } from 'react';
import Link from 'next/link';

import { Box, Button } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { css } from '@headout/pixie/css';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { trackEvent } from 'Utils/analytics';
import { ENDPOINTS } from 'Utils/apiEndpoints';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { signOut } from 'Thunks/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { DELETE_ACCOUNT_MODAL_TYPE } from '../deleteAccountSection';
import { DELETE_ACCOUNT_MEDIA_URL } from '../utils';

interface DeleteConfirmationContainerProps {
	onClose: () => void;
	onStateChange: (state: DELETE_ACCOUNT_MODAL_TYPE) => void;
}

export const DeleteConfirmationContent = ({
	onClose,
	onStateChange,
}: DeleteConfirmationContainerProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const handleDeleteAccount = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ACCOUNT_DELETION_INITIATED,
		});
		onStateChange(DELETE_ACCOUNT_MODAL_TYPE.LOADING);
		const url = `${getApiBaseUrl()}${ENDPOINTS.REQUEST_ACCOUNT_DELETION}`;
		return fetch(url, {
			method: 'POST',
		})
			.then(response => response.json())
			.then(res => {
				if (res.error) {
					onStateChange(DELETE_ACCOUNT_MODAL_TYPE.ERROR);
				} else {
					trackEvent({
						eventName: ANALYTICS_EVENTS.ACCOUNT_DELETION_SUCCESS,
					});
					onStateChange(DELETE_ACCOUNT_MODAL_TYPE.SUCCESS);
					setTimeout(() => {
						dispatch(signOut());
					}, 2000);
				}
			})
			.catch(() => {
				onStateChange(DELETE_ACCOUNT_MODAL_TYPE.ERROR);
			});
	};
	return (
		<div
			className={deleteConfirmationModalContainer}
			data-qa-marker='delete-account-confirmation-content'
		>
			<div>
				<Box
					display='flex'
					width='100%'
					alignItems='center'
					justifyContent='center'
				>
					<Image
						url={DELETE_ACCOUNT_MEDIA_URL}
						alt='Delete Account Illustration'
						width={300}
						height={180}
						data-qa-marker='delete-account-icon'
						className={css({
							textAlign: 'center',
							'& img': {
								display: 'inline-block',
							},
						})}
					/>
				</Box>
				<h2
					className={legalTextHeadingWithMargin}
					data-qa-marker='delete-account-title'
				>
					{intl.t('THINK_TWICE')}
				</h2>
				<ul data-qa-marker='delete-account-info-list'>
					<li className={legalText}>
						{intl.t('ACCOUNT_DELETE_TEXT_1')}
					</li>
					<li className={legalText}>
						{intl
							.t('ACCOUNT_DELETE_TEXT_2')
							.split(intl.t('FT_SUPPORT_MAIL'))
							.map(
								(
									part: string,
									index: number,
									array: string[],
								) => (
									<Fragment
										key={`${index}-${part.slice(0, 24)}`}
									>
										{part}
										{index < array.length - 1 && (
											<Link
												prefetch={false}
												className={linkText}
												href={`mailto:${intl.t(
													'FT_SUPPORT_MAIL',
												)}`}
												data-qa-marker='delete-account-support-email'
											>
												{intl.t('FT_SUPPORT_MAIL')}
											</Link>
										)}
									</Fragment>
								),
							)}
					</li>
					<li className={legalText}>
						{intl.t('ACCOUNT_DELETE_TEXT_3')}
					</li>
				</ul>
			</div>
			<div className={deleteButtonContainer}>
				<Button
					as={'button'}
					size='medium'
					variant='tertiary'
					state={'default'}
					btnType='black'
					primaryText={intl.t('I_WILL_STAY')}
					onClick={onClose}
					data-qa-marker='delete-account-cancel-button'
				/>
				<Button
					as={'button'}
					btnType='black'
					size='medium'
					variant='primary'
					state={'default'}
					primaryText={intl.t('DELETE_ACCOUNT')}
					onClick={handleDeleteAccount}
					data-qa-marker='delete-account-confirm-button'
				/>
			</div>
		</div>
	);
};

const deleteConfirmationModalContainer = css({
	width: '420px',
	maxHeight: '580px',
	justifyContent: 'space-between',
});

const deleteButtonContainer = css({
	display: 'flex',
	flexDirection: 'row',
	marginTop: '12px',
	gap: '12px',
});

const legalText = css({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	margin: '16px 0',
	paddingLeft: '10px',
	position: 'relative',
	listStyle: 'none',
	'&::before': {
		content: '""',
		position: 'absolute',
		left: '0',
		top: '8px',
		width: '4px',
		height: '4px',
		backgroundColor: 'semantic.text.grey.2',
		borderRadius: '50%',
	},
});

const legalTextHeadingWithMargin = css({
	textStyle: 'heading.medium',
	color: 'semantic.text.grey.1',
	marginTop: '8px',
});

const linkText = css({
	textStyle: 'ui.label.underline.regular.heavy',
	color: '#E5006E',
});
