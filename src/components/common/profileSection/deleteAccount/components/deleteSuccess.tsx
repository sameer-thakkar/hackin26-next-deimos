import { useCallback } from 'react';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { signOut } from 'Thunks/user';

interface IDeleteSuccessContainerProps {
	onClose: () => void;
}

export const DeleteSuccessContainer = ({
	onClose,
}: IDeleteSuccessContainerProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();

	const handleCloseModal = useCallback(() => {
		dispatch(signOut());
		onClose?.();
	}, [dispatch, onClose]);

	return (
		<div
			className={container}
			data-qa-marker='delete-account-success-content'
		>
			<div
				className={successfulHeadingText}
				data-qa-marker='delete-account-success-title'
			>
				{intl.t('REQUEST_SUCCESSFUL')}
			</div>
			<div
				className={thankYouText}
				data-qa-marker='delete-account-success-message'
			>
				{intl.t('ACCOUNT_BE_DAYS_DELETED')}
			</div>
			<Button
				as={'button'}
				size='medium'
				variant='primary'
				state={'default'}
				primaryText={intl.t('GOT_IT')}
				btnType='black'
				onClick={handleCloseModal}
				data-qa-marker='delete-account-success-button'
			/>
		</div>
	);
};
const container = css({
	width: '420px',
	maxHeight: '182px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'flex-start',
	justifyContent: 'center',
});

const successfulHeadingText = css({
	textStyle: 'heading.medium',
	color: 'Color/Semantic/Text/grey-1',
});

const thankYouText = css({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	marginTop: '4px',
	marginBottom: '22px',
});
