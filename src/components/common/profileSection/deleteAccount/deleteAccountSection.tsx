import { useRef, useState } from 'react';

import { Modal, type TModalRef } from '@headout/espeon/components/common/Modal';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import LinkCTA from '../../linkCTA';

import { DeleteConfirmationContent } from './components/deleteConfirmationContent';
import { DeleteErrorContainer } from './components/deleteError';
import { DeleteLoadingContainer } from './components/deleteLoader';
import { DeleteSuccessContainer } from './components/deleteSuccess';

export enum DELETE_ACCOUNT_MODAL_TYPE {
	INITIAL = 'INITIAL',
	CONFIRMATION = 'CONFIRMATION',
	LOADING = 'LOADING',
	SUCCESS = 'SUCCESS',
	ERROR = 'ERROR',
}

export const DeleteAccountSection = () => {
	const modalRef = useRef<TModalRef>(null);
	const [viewState, setViewState] = useState<DELETE_ACCOUNT_MODAL_TYPE>(
		DELETE_ACCOUNT_MODAL_TYPE.INITIAL,
	);
	const [isAnimating, setIsAnimating] = useState(false);

	const onDeleteAccount = () => {
		setViewState(DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION);
		modalRef.current?.open();
		trackEvent({
			eventName: ANALYTICS_EVENTS.USER_PROFILE.DELETE_ACCOUNT,
		});
	};

	const onCloseModal = () => {
		setViewState(DELETE_ACCOUNT_MODAL_TYPE.INITIAL);
	};

	const handleCloseModal = () => {
		modalRef.current?.close();
		onCloseModal();
	};

	const handleStateChange = (newState: DELETE_ACCOUNT_MODAL_TYPE) => {
		setIsAnimating(true);
		setTimeout(() => {
			setViewState(newState);
			setIsAnimating(false);
		}, 300);
	};

	return (
		<>
			<LinkCTA
				as='button'
				size='regular'
				text={strings.DELETE_ACCOUNT}
				onClick={onDeleteAccount}
				aria-label='Delete Account'
				className='item-link account-item'
				underline={false}
				data-qa-marker='delete-account-button'
			/>
			<Modal
				ref={modalRef}
				headerScrollBehavior={false}
				showCloseIcon={
					viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION
				}
				onClose={onCloseModal}
				data-qa-marker='delete-account-modal'
			>
				<div className={modalContentContainer}>
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker='delete-account-confirmation'
						>
							<DeleteConfirmationContent
								onClose={handleCloseModal}
								onStateChange={handleStateChange}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.LOADING && (
						<div
							className={`${container} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker='delete-account-loading'
						>
							<DeleteLoadingContainer />
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.SUCCESS && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker='delete-account-success'
						>
							<DeleteSuccessContainer
								onClose={handleCloseModal}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.ERROR && (
						<div
							className={`${container} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker='delete-account-error'
						>
							<DeleteErrorContainer onClose={handleCloseModal} />
						</div>
					)}
				</div>
			</Modal>
		</>
	);
};

const container = css({
	width: '420px',
	maxHeight: '182px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
});

const modalContentContainer = css({
	position: 'relative',
	width: '100%',
	height: '100%',
	'& .animate-in': {
		opacity: 1,
		transform: 'scale(1)',
		transition: 'all 0.3s ease-in-out',
	},
	'& .animate-out': {
		opacity: 0,
		transform: 'scale(0.95)',
		transition: 'all 0.3s ease-in-out',
	},
});
