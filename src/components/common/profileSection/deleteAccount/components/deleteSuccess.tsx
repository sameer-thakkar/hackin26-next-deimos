import { useCallback } from 'react';
import { useDispatch } from 'react-redux';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { signOut } from 'Thunks/user';

import { strings } from 'Constants/strings';

interface IDeleteSuccessContainerProps {
	onClose: () => void;
}

export const DeleteSuccessContainer = ({
	onClose,
}: IDeleteSuccessContainerProps) => {
	const dispatch = useDispatch();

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
				{strings.REQUEST_SUCCESSFUL}
			</div>
			<div
				className={thankYouText}
				data-qa-marker='delete-account-success-message'
			>
				{strings.ACCOUNT_BE_DAYS_DELETED}
			</div>
			<Button
				as={'button'}
				size='medium'
				variant='primary'
				state={'default'}
				primaryText={strings.GOT_IT}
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
	textStyle: 'Semantics/Heading/Medium',
	color: 'Color/Semantic/Text/grey-1',
});

const thankYouText = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'Color/Semantic/Text/grey-2',
	marginTop: '4px',
	marginBottom: '22px',
});
